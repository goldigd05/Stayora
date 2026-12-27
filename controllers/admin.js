const mongoose = require("mongoose");
const Listing = require("../models/listing.js");
const Review = require("../models/review.js");
const Report = require("../models/report.js");
const User = require("../models/user.js");
const Feedback = require("../models/feedback.js");
const { cloudinary } = require("../cloudConfig.js");
const { pageNumber, pageCount } = require("../utils/paginate.js");
const PAGE_SIZE = 20;

// Ek section ka ek page database se laata hai
const paged = async (Model, filter, value, build) => {
  const totalPages = pageCount(await Model.countDocuments(filter), PAGE_SIZE);
  const page = Math.min(pageNumber(value), totalPages);
  const items = await build(Model.find(filter)).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE);
  return { items, page, totalPages };
};

const removePhotos = (images = []) =>
  Promise.allSettled(
    images
      .filter((image) => image?.filename)
      .map((image) => cloudinary.uploader.destroy(image.filename))
  );

module.exports.dashboard = async (req, res) => {
  const feedback = await paged(Feedback, {}, req.query.feedbackPage,
    (q) => q.populate("user", "username").sort({ createdAt: -1 }));
  const reports = await paged(Report, {}, req.query.reportPage,
    (q) => q.populate("place").populate("reporter", "username").sort({ createdAt: -1 }));
  const search = typeof req.query.userSearch === "string" ? req.query.userSearch.trim() : "";
  const userFilter = search
    ? {
        $or: ["fullName", "username", "email", "phone", "profession", "city"].map((field) => ({
          [field]: new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"),
        })),
      }
    : {};
  const users = await paged(User, userFilter, req.query.userPage, (q) => q
    .select("profilePhoto fullName username email phone profession city state isVerified createdAt isAdmin")
    .sort({ username: 1 }));
  const places = await paged(Listing, {}, req.query.placePage,
    (q) => q.populate("owner", "username").sort({ _id: -1 }));
  const reviews = await paged(Review, {}, req.query.reviewPage,
    (q) => q.populate("place").populate("author", "username").sort({ createdAT: -1 }));
  // Purane reviews jinme place save nahi tha
  const orphans = reviews.items.filter((r) => !r.place);
  if (orphans.length) {
    const found = await Listing.find({ reviews: { $in: orphans.map((r) => r._id) } });
    for (const review of orphans) {
      review.place = found.find((p) => p.reviews.some((id) => id.equals(review._id)));
    }
  }
  const sections = { reports, users, places, reviews, feedback };
  const data = Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, v.items]));
  const query = Object.fromEntries(Object.entries(req.query).filter(([, v]) => typeof v === "string"));
  res.render("admin/dashboard.ejs", { ...data, pages: sections, query, search });
};

module.exports.resolveReport = async (req, res) => {
  const { reportId } = req.params;
  if (!mongoose.isValidObjectId(reportId)) {
    req.flash("error", "This report does not exist");
    return res.redirect("/admin");
  }
  const report = await Report.findByIdAndDelete(reportId);
  req.flash(report ? "success" : "error", report ? "Report resolved" : "This report does not exist");
  res.redirect("/admin");
};

module.exports.deletePlace = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    req.flash("error", "This place does not exist");
    return res.redirect("/admin");
  }
  const listing = await Listing.findByIdAndDelete(id);
  if (!listing) {
    req.flash("error", "This place does not exist");
    return res.redirect("/admin");
  }
  await Review.deleteMany({ _id: { $in: listing.reviews } });
  await Report.deleteMany({ place: listing._id });
  await removePhotos(listing.images);
  if (!listing.images?.length && listing.image?.filename && listing.image.filename !== "listingimage") {
    await removePhotos([listing.image]);
  }
  await User.updateMany({}, { $pull: { wishlist: listing._id } });
  req.flash("success", "Place deleted");
  res.redirect("/admin");
};

module.exports.deleteUser = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    req.flash("error", "This user does not exist");
    return res.redirect("/admin");
  }
  const target = await User.findById(id);
  if (!target) {
    req.flash("error", "This user does not exist");
    return res.redirect("/admin");
  }
  if (target._id.equals(req.user._id)) {
    req.flash("error", "You cannot delete your own admin account");
    return res.redirect("/admin");
  }
  if (target.isAdmin) {
    req.flash("error", "You cannot delete another administrator");
    return res.redirect("/admin");
  }

  const targetPhoto = target.profilePhoto;
  if (targetPhoto?.filename) {
    await cloudinary.uploader.destroy(targetPhoto.filename)
      .catch((err) => console.error("Profile photo cleanup failed:", err.message));
  }
  const listings = await Listing.find({ owner: target._id });
  const listingReviewIds = listings.flatMap((listing) => listing.reviews || []);
  await removePhotos(listings.flatMap((listing) => listing.images || []));
  const legacyImages = listings
    .map((listing) => listing.image)
    .filter((image) => image?.filename && image.filename !== "listingimage");
  await removePhotos(legacyImages);

  const authoredReviews = await Review.find({ author: target._id }).select("_id");
  const authoredReviewIds = authoredReviews.map((review) => review._id);
  await Listing.updateMany(
    {},
    { $pull: { reviews: { $in: [...listingReviewIds, ...authoredReviewIds] } } }
  );
  await Review.deleteMany({ _id: { $in: [...listingReviewIds, ...authoredReviewIds] } });
  await Listing.deleteMany({ owner: target._id });
  await User.updateMany({}, { $pull: { wishlist: { $in: listings.map((listing) => listing._id) } } });
  await Report.deleteMany({ $or: [{ reporter: target._id }, { place: { $in: listings.map((listing) => listing._id) } }] });
  await Feedback.deleteMany({ user: target._id });
  await User.findByIdAndDelete(target._id);

  req.flash("success", "User and their places, photos and reviews deleted");
  res.redirect("/admin");
};

module.exports.deleteReview = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    req.flash("error", "This review does not exist");
    return res.redirect("/admin");
  }
  const review = await Review.findById(id);
  if (!review) {
    req.flash("error", "This review does not exist");
    return res.redirect("/admin");
  }
  await Listing.updateMany({ reviews: review._id }, { $pull: { reviews: review._id } });
  await Review.findByIdAndDelete(review._id);
  req.flash("success", "Review deleted");
  res.redirect("/admin");
};

module.exports.approveFeedback = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    req.flash("error", "This feedback does not exist");
    return res.redirect("/admin");
  }
  const feedback = await Feedback.findById(id);
  if (!feedback) {
    req.flash("error", "This feedback does not exist");
    return res.redirect("/admin");
  }
  feedback.approved = true;
  await feedback.save();
  req.flash("success", "Feedback approved");
  res.redirect("/admin");
};

module.exports.deleteFeedback = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    req.flash("error", "This feedback does not exist");
    return res.redirect("/admin");
  }
  const feedback = await Feedback.findByIdAndDelete(id);
  req.flash(feedback ? "success" : "error", feedback ? "Feedback deleted" : "This feedback does not exist");
  res.redirect("/admin");
};

module.exports.verifyPlace = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    req.flash("error", "This place does not exist");
    return res.redirect("/admin");
  }
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "This place does not exist");
    return res.redirect("/admin");
  }
  listing.lastVerified = req.body.lastVerified;
  await listing.save();
  req.flash("success", "Last verified date updated");
  res.redirect("/admin");
};
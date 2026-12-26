const mongoose = require("mongoose");
const Listing = require("../models/listing.js");
const Review = require("../models/review.js");
const Report = require("../models/report.js");
const User = require("../models/user.js");
const Feedback = require("../models/feedback.js");
const { cloudinary } = require("../cloudConfig.js");

const removePhotos = (images = []) =>
  Promise.allSettled(
    images
      .filter((image) => image?.filename)
      .map((image) => cloudinary.uploader.destroy(image.filename))
  );

module.exports.dashboard = async (req, res) => {
  const feedback = await Feedback.find({}).populate("user", "username").sort({ createdAt: -1 });
  const reports = await Report.find({})
    .populate("place")
    .populate("reporter", "username")
    .sort({ createdAt: -1 });
  const search = typeof req.query.userSearch === "string" ? req.query.userSearch.trim() : "";
  const userFilter = search
    ? {
        $or: ["fullName", "username", "email", "phone", "profession", "city"].map((field) => ({
          [field]: new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"),
        })),
      }
    : {};
  const users = await User.find(userFilter)
    .select("profilePhoto fullName username email phone profession city state isVerified createdAt isAdmin")
    .sort({ username: 1 });
  const places = await Listing.find({}).populate("owner", "username").sort({ _id: -1 });
  let reviews = await Review.find({})
    .populate("place")
    .populate("author", "username")
    .sort({ createdAT: -1 });
  const reviewListingMap = await Listing.find({ reviews: { $exists: true, $ne: [] } })
    .populate({ path: "reviews", populate: { path: "author", select: "username" } });
  const knownReviewIds = new Set(reviews.map((review) => review._id.toString()));
  for (const listing of reviewListingMap) {
    for (const review of listing.reviews || []) {
      const knownReview = reviews.find((item) => item._id.toString() === review._id.toString());
      if (knownReview && !knownReview.place) {
        knownReview.place = listing;
      } else if (!knownReviewIds.has(review._id.toString())) {
        const reviewObject = review.toObject ? review.toObject() : review;
        reviews.push({ ...reviewObject, place: listing });
      }
    }
  }
  res.render("admin/dashboard.ejs", { reports, users, places, reviews, feedback, search });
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
  if (targetPhoto?.filename) await cloudinary.uploader.destroy(targetPhoto.filename);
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

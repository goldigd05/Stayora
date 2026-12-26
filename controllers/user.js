const User = require("../models/user.js");
const Listing = require("../models/listing.js");
const Review = require("../models/review.js");
const Report = require("../models/report.js");
const Feedback = require("../models/feedback.js");
const { cloudinary } = require("../cloudConfig.js");

const removePhotos = async (images = []) => {
  const filenames = [...new Set(
    images
      .filter((image) => image?.filename && image.filename !== "listingimage")
      .map((image) => image.filename)
  )];
  const results = await Promise.allSettled(
    filenames.map((filename) => cloudinary.uploader.destroy(filename))
  );
  const failed = results.find((result) => result.status === "rejected");
  if (failed) throw failed.reason;
};

module.exports.isUserSignedIn = (req, res) => {
  res.render("users/signup.ejs");
};

module.exports.createUser = async (req, res, next) => {
  try {
    const { email, username, password } = req.body;
    if (!password || password.length < 8) {
  req.flash("error", "Password must be at least 8 characters");
  return res.redirect("/signup");
}
    const existingEmail = await User.findOne({ email: email.trim() });
    if (existingEmail) {
      req.flash("error", "An account already exists with that email.");
      return res.redirect("/signup");
    }
    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      req.flash("error", "That username is already taken.");
      return res.redirect("/signup");
    }
    const newUser = new User({ email, username });
    const registeredUser = await User.register(newUser, password);
    // Signup ke baad seedha login
    req.login(registeredUser, (err) => {
      if (err) return next(err);
      req.flash("success", "Welcome to Stayora");
      res.redirect(res.locals.redirectUrl || "/listings");
    });
  } catch (e) {
    if (e.code === 11000) {
      const field = e.keyPattern?.email ? "email" : e.keyPattern?.username ? "username" : null;
      if (field === "email") req.flash("error", "An account already exists with that email.");
      else if (field === "username") req.flash("error", "That username is already taken.");
      else req.flash("error", "An account already exists with that email or username.");
    } else if (e.name === "UserExistsError") {
      req.flash("error", "That username is already taken.");
    } else {
      req.flash("error", e.message);
    }
    res.redirect("/signup");
  }
};

module.exports.renderLoginForm = (req, res) => {
  res.render("users/login.ejs");
};

module.exports.loginUser = (req, res) => {
  req.flash("success", "Welcome back to Stayora!");
  res.redirect(res.locals.redirectUrl || "/listings");
};

module.exports.logoutUser = (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.flash("success", "Logged out successfully");
    res.redirect("/listings");
  });
};

module.exports.dashboard = async (req, res) => {
  const myPlaces = await Listing.find({ owner: req.user._id }).sort({ _id: -1 });
  const myReviews = await Review.find({ author: req.user._id })
    .populate("place")
    .sort({ createdAT: -1 });

  const fallbackReviews = await Listing.find({ reviews: { $exists: true } })
    .populate({ path: "reviews", populate: { path: "author" } })
    .lean();
  const knownReviewIds = new Set(myReviews.map((review) => review._id.toString()));
  for (const listing of fallbackReviews) {
    for (const review of listing.reviews || []) {
      const knownReview = myReviews.find((item) => item._id && item._id.toString() === review._id.toString());
      if (knownReview && !knownReview.place) {
        knownReview.place = listing;
      } else if (!knownReviewIds.has(review._id.toString()) && review.author?._id?.equals(req.user._id)) {
        myReviews.push({ ...review, place: listing });
      }
    }
  }

  res.render("users/dashboard.ejs", { myPlaces, myReviews });
};

module.exports.renderSettings = (req, res) => {
  res.render("users/settings.ejs");
};

module.exports.changePassword = async (req, res, next) => {
  try {
    await req.user.changePassword(req.body.currentPassword, req.body.newPassword);
  } catch (err) {
    if (err.name === "IncorrectPasswordError") {
      req.flash("error", "Current password is incorrect");
      return res.redirect("/settings");
    }
    throw err;
  }
  await User.updateOne({ _id: req.user._id }, { $inc: { sessionVersion: 1 } });
  req.logout((err) => {
    if (err) return next(err);
    req.flash("success", "Password changed. Please log in again.");
    res.redirect("/login");
  });
};

module.exports.deleteAccount = async (req, res, next) => {
  const { user } = await req.user.authenticate(req.body.currentPassword);
  if (!user) {
    req.flash("error", "Current password is incorrect");
    return res.redirect("/settings");
  }

  const userId = req.user._id;
  const listings = await Listing.find({ owner: userId });
  const authoredReviews = await Review.find({ author: userId }).select("_id");
  const reviewIds = authoredReviews.map((review) => review._id);
  const listingPhotos = listings.flatMap((listing) => [
    ...(listing.images || []),
    listing.image,
  ]);
  await removePhotos(listingPhotos);

  if (reviewIds.length) {
    await Listing.updateMany(
      { reviews: { $in: reviewIds } },
      { $pull: { reviews: { $in: reviewIds } } }
    );
  }
  await Review.deleteMany({ author: userId });
  await Promise.all(listings.map((listing) => Listing.findByIdAndDelete(listing._id)));
  await Report.deleteMany({ reporter: userId });
  await Feedback.deleteMany({ user: userId });
  await User.findByIdAndDelete(userId);

  req.logout((err) => {
    if (err) return next(err);
    req.flash("success", "Your account and its content have been deleted");
    res.redirect("/listings");
  });
};
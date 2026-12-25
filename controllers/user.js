const User = require("../models/user.js");
const Listing = require("../models/listing.js");
const Review = require("../models/review.js");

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
    const newUser = new User({ email, username });
    const registeredUser = await User.register(newUser, password);
    // Signup ke baad seedha login
    req.login(registeredUser, (err) => {
      if (err) return next(err);
      req.flash("success", "Welcome to Stayora");
      res.redirect(res.locals.redirectUrl || "/listings");
    });
  } catch (e) {
    req.flash("error", e.message);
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
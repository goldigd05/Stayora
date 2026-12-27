// Auth, owner/author checks aur form validation
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const Review = require("./models/review.js");
const { keepForm } = require("./utils/form.js");
const {
  listingSchema,
  reviewSchema,
  reportSchema,
  lastVerifiedSchema,
  changePasswordSchema,
  deleteAccountSchema,
  feedbackSchema,
  signupSchema,
  profileSchema,
} = require("./schema.js");

// Login zaroori; GET page ho to login ke baad wahi wapas le jata hai
module.exports.isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    req.session.redirectUrl = req.method === "GET" ? req.originalUrl : "/listings";
    req.flash("error", "Please log in first");
    return res.redirect("/login");
  }
  next();
};

module.exports.isVerified = (req, res, next) => {
  if (req.user?.isVerified === false) {
    req.flash("error", "Verify your email before making changes.");
    return res.redirect(req.get("Referrer") || "/dashboard");
  }
  next();
};

// Passport login par session badalta hai, isliye URL pehle locals mein rakhte hain
module.exports.saveRedirectUrl = (req, res, next) => {
  if (req.session.redirectUrl) {
    res.locals.redirectUrl = req.session.redirectUrl;
  }
  next();
};

module.exports.isOwner = async (req, res, next) => {
  const { id } = req.params;
  const listing = mongoose.isValidObjectId(id) ? await Listing.findById(id) : null;
  if (!listing) {
    req.flash("error", "This listing does not exist");
    return res.redirect("/listings");
  }
  if (!listing.owner?.equals(req.user._id)) {
    req.flash("error", "You are not the owner of this listing");
    return res.redirect(`/listings/${id}`);
  }
  next();
};

module.exports.isReviewAuthor = async (req, res, next) => {
  const { id, reviewId } = req.params;
  const review = mongoose.isValidObjectId(reviewId) ? await Review.findById(reviewId) : null;
  if (!review) {
    req.flash("error", "This review does not exist");
    return res.redirect(`/listings/${id}`);
  }
  if (!review.author?.equals(req.user._id)) {
    req.flash("error", "You are not the author of this review");
    return res.redirect(`/listings/${id}`);
  }
  next();
};

// Error ho to usi page par popup ke saath wapas bhejta hai
const validate = (schema, fallback, formData) => (req, res, next) => {
  const { error, value } = schema.validate(req.body || {});
  if (error) {
    if (formData) keepForm(req, formData(req.body || {}));
    req.flash("error", error.details.map((el) => el.message).join(", "));
    return res.redirect(req.get("Referrer") || fallback || "/listings");
  }
  req.body = value;
  next();
};

module.exports.validateListing = validate(listingSchema, "/listings", (body) => body.listing);
module.exports.validateReview = validate(reviewSchema);
module.exports.validateReport = validate(reportSchema);
module.exports.validateLastVerified = validate(lastVerifiedSchema);
module.exports.validatePasswordChange = validate(changePasswordSchema);
module.exports.validateAccountDeletion = validate(deleteAccountSchema);
module.exports.validateFeedback = validate(feedbackSchema);
module.exports.validateSignup = validate(signupSchema, "/signup", (body) => body);
module.exports.validateProfile = validate(profileSchema, "/profile");

module.exports.isAdmin = (req, res, next) => {
  if (!req.user?.isAdmin) {
    req.flash("error", "Admin access required");
    return res.redirect("/listings");
  }
  next();
};
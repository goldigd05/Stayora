// Signup, login, logout routes
const express = require("express");
const router = express.Router();
const passport = require("passport");
const multer = require("multer");
const { rateLimit } = require("express-rate-limit");
const wrapAsync = require("../utils/wrapAsync.js");
const {
  saveRedirectUrl,
  isLoggedIn,
  validateSignup,
  validateProfile,
} = require("../middleware.js");
const userController = require("../controllers/user.js");
const verifyCaptcha = require("../utils/turnstile.js");
const { validatePasswordChange, validateAccountDeletion } = require("../middleware.js");
const wishlistController = require("../controllers/wishlist.js");
// Login/signup me sirf simple text allow karo (object ya bahut lamba input nahi)
const checkAuthInput = (req, res, next) => {
  const { username, password, email } = req.body || {};
  const bad = (v, max) => typeof v !== "string" || !v.trim() || v.length > max;
  if (bad(username, 50) || bad(password, 128) || (req.path === "/signup" && bad(email, 100))) {
    req.flash("error", "Please enter valid details");
    return res.redirect(req.path);
  }
  next();
};
const makeAuthActionLimiter = () => rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: "Too many requests. Please try again in 15 minutes.",
});
const resendLimiter = makeAuthActionLimiter();
const forgotLimiter = makeAuthActionLimiter();
const resetLimiter = makeAuthActionLimiter();
const profileLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: "Too many profile updates. Please try again in 15 minutes.",
});
const profileUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (["image/jpeg", "image/png"].includes(file.mimetype)) return cb(null, true);
    cb(new Error("PROFILE_IMAGE_TYPE"));
  },
});
const uploadProfile = (req, res, next) => {
  profileUpload.single("profilePhoto")(req, res, (err) => {
    if (!err) return next();
    const message = err.code === "LIMIT_FILE_SIZE"
      ? "Profile photo must be 2 MB or smaller."
      : err.message === "PROFILE_IMAGE_TYPE"
        ? "Profile photo must be a JPG or PNG."
        : "Please choose a valid profile photo.";
    req.flash("error", message);
    res.redirect(req.path === "/signup" ? "/signup" : "/profile");
  });
};
const validatePhotoSignature = (req, res, next) => {
  if (!req.file) return next();
  const bytes = req.file.buffer;
  const isJpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = bytes.length >= 8
    && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (!isJpeg && !isPng) {
    req.flash("error", "Profile photo must be a valid JPG or PNG.");
    return res.redirect(req.path === "/signup" ? "/signup" : "/profile");
  }
  next();
};
router.get("/signup", userController.isUserSignedIn);

// saveRedirectUrl: signup ke baad usi page par wapas
router.post(
  "/signup",
  uploadProfile,
  validatePhotoSignature,
  wrapAsync(verifyCaptcha),
  checkAuthInput,
  validateSignup,
  saveRedirectUrl,
  wrapAsync(userController.createUser)
);

router.get("/login", userController.renderLoginForm);

router.post("/login",
  checkAuthInput,
  saveRedirectUrl,
  passport.authenticate("local", { failureFlash: true, failureRedirect: "/login" }),
  userController.loginUser
)

router.get("/login/otp", userController.renderOtpForm);
router.post("/login/otp", wrapAsync(userController.verifyOtp));

router.post("/logout", userController.logoutUser);

router.get("/verify-email/:token", wrapAsync(userController.verifyEmail));
router.post("/verification/resend", resendLimiter, isLoggedIn, wrapAsync(userController.resendVerification));
router.get("/forgot-password", userController.renderForgotPassword);
router.post("/forgot-password", forgotLimiter, wrapAsync(userController.forgotPassword));
router.get("/reset-password/:token", wrapAsync(userController.renderResetPassword));
router.post("/reset-password/:token", resetLimiter, (req, res, next) => {
  const { password, confirmPassword } = req.body || {};
  if (typeof password !== "string" || password.length < 8 || password.length > 128 ||
      password !== confirmPassword) {
    req.flash("error", "Enter matching passwords with at least 8 characters.");
    return res.redirect(`/reset-password/${encodeURIComponent(req.params.token)}`);
  }
  next();
}, wrapAsync(userController.resetPassword));

router.get("/dashboard", isLoggedIn, wrapAsync(userController.dashboard));
router.get("/settings", isLoggedIn, userController.renderSettings);
router.get("/profile", isLoggedIn, userController.renderProfile);
router.post(
  "/profile",
  isLoggedIn,
  profileLimiter,
  uploadProfile,
  validatePhotoSignature,
  validateProfile,
  wrapAsync(userController.updateProfile)
);
router.post(
  "/settings/password",
  isLoggedIn,
  validatePasswordChange,
  wrapAsync(userController.changePassword)
);
router.post(
  "/settings/delete",
  isLoggedIn,
  validateAccountDeletion,
  wrapAsync(userController.deleteAccount)
);

router.get("/wishlist", isLoggedIn, wrapAsync(wishlistController.index));
router.post("/wishlist/:id", isLoggedIn, wrapAsync(wishlistController.add));
router.post("/wishlist/:id/remove", isLoggedIn, wrapAsync(wishlistController.remove));

module.exports = router;
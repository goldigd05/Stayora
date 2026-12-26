// Signup, login, logout routes
const express = require("express");
const router = express.Router();
const passport = require("passport");
const wrapAsync = require("../utils/wrapAsync.js");
const { saveRedirectUrl, isLoggedIn } = require("../middleware.js");
const userController = require("../controllers/user.js");
const { validatePasswordChange, validateAccountDeletion } = require("../middleware.js");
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
router.get("/signup", userController.isUserSignedIn);

// saveRedirectUrl: signup ke baad usi page par wapas
router.post("/signup", checkAuthInput, saveRedirectUrl, wrapAsync(userController.createUser));

router.get("/login", userController.renderLoginForm);

router.post("/login",
  checkAuthInput,
  saveRedirectUrl,
  passport.authenticate("local", { failureFlash: true, failureRedirect: "/login" }),
  userController.loginUser
)

router.post("/logout", userController.logoutUser);

router.get("/dashboard", isLoggedIn, wrapAsync(userController.dashboard));
router.get("/settings", isLoggedIn, userController.renderSettings);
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

module.exports = router;
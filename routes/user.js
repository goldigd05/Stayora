// Signup, login, logout routes
const express = require("express");
const router = express.Router();
const passport = require("passport");
const wrapAsync = require("../utils/wrapAsync.js");
const { saveRedirectUrl, isLoggedIn } = require("../middleware.js");
const userController = require("../controllers/user.js");
const { validatePasswordChange, validateAccountDeletion } = require("../middleware.js");

router.get("/signup", userController.isUserSignedIn);

// saveRedirectUrl: signup ke baad usi page par wapas
router.post("/signup", saveRedirectUrl, wrapAsync(userController.createUser));

router.get("/login", userController.renderLoginForm);

router.post("/login",
  saveRedirectUrl,
  passport.authenticate("local", { failureFlash: true, failureRedirect: "/login" }),
  userController.loginUser
);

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
// Signup, login, logout routes
const express = require("express");
const router = express.Router();
const passport = require("passport");
const wrapAsync = require("../utils/wrapAsync.js");
const { saveRedirectUrl, isLoggedIn } = require("../middleware.js");
const userController = require("../controllers/user.js");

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

module.exports = router;
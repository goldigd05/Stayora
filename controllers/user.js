

const User = require("../models/user.js");  
 

module.exports.isUserSignedIn =  (req, res) => {
    res.render("users/signup.ejs");//form bheja 
};
module.exports.createUser = async (req, res, next) => {
  try {
    let { email, username, password } = req.body;
    // User model ka register helper credentials ke saath account create karta hai.
    let newUser = new User({ email, username });
    let registeredUser = await User.register(newUser, password);
    // Signup ke turant baad user ko automatically login karata hai.
    req.login(registeredUser, (err) => {
      if (err) {
        return next(err);
      }
      req.flash("success", "Welcome to Stayora");
      res.redirect("/listings");
    });
  } catch (e) {
    // Registration failure ko user-visible flash message bana kar form par wapas bhejta hai.
    req.flash("error", e.message);
    res.redirect("/signup");
  }
};
module.exports.renderLoginForm =  (req, res) => {
    res.render("users/login.ejs");
};
module.exports.loginUser =async  (req, res) => {
    // Login success ka one-time message agli rendered page ke liye store karta hai.
    req.flash("success", "Welcome back to Stayora!");
    // IsLoggedIn middleware ne login se pehle URL save kiya ho to wapas wahi bhejta hai.
    let redirectUrl = res.locals.redirectUrl || "/listings";
    res.redirect(redirectUrl);
};

module.exports.logoutUser = (req, res,next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        req.flash("success", "Logged out successfully");
        res.redirect("/listings");
    });
};
   
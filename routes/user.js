// File overview: Signup, login aur logout ke user-facing HTTP endpoints rakhta hai.
// Isme GET/POST /signup, GET/POST /login aur GET /logout routes hain.
// app.js is router ko root path par mount karta hai; User model models/user.js aur redirect middleware middleware.js me defined hain.

// Express Router user authentication routes ko ek jagah group karta hai.
const express = require("express");
// Is module ke auth route handlers ka router instance.
const router = express.Router();
// User model me registration aur Passport Local methods available hote hain; models/user.js me defined hai.
const User = require("../models/user.js");
// Async errors ko Express error middleware tak forward karta hai; utils/wrapAsync.js me defined hai.
const wrapAsync = require("../utils/wrapAsync.js");
// Passport authentication middleware login credentials verify karta hai.
const passport = require("passport");
// Session me saved destination ko response locals me rakhta hai; middleware.js me defined hai.
const { saveRedirectUrl } = require("../middleware.js");

// GET /signup: signup form render karta hai; input URL nahi, response users/signup.ejs page hai.
router.get("/signup", (req, res) => {
    res.render("users/signup.ejs");//form bheja 
}); 
//ab form ka data save krna hai 
// POST /signup: form se email/username/password lekar User.register se naya account banata hai.
// Success par user ko login karke /listings bhejta hai; failure par flash error ke saath /signup par redirect.
// User.register password ko plugin ke zariye handle karta hai; yeh route users/signup.ejs form se submit hota hai.
router.post("/signup", 
    wrapAsync(async (req, res) => {
   try{
     let { email, username, password } = req.body;
    // User model ka register helper credentials ke saath account create karta hai.
    let newUser = new User({ email, username });
    let registeredUser = await User.register(newUser, password);
    req.login(registeredUser, (err) => {
        if(err){
            // NOTE: Handler me `next` parameter nahi liya gaya, isliye callback ka next(err) call yahan fail ho sakta hai.
            return next(err);
        }
        req.flash("success", "Welcome to Stayora");
    res.redirect("/listings");
    });
    //ye method user model se aata hai jo ki passport local mongoose se aata hai ye password ko hash krke save krta hai alg se kuch nhi savekrn db me autosave krta hai
    
   } catch (e) {
    // Registration failure ko user-visible flash message bana kar form par wapas bhejta hai.
    req.flash("error", e.message);
    res.redirect("/signup");
   }
}));
// GET /login: login form render karta hai; response users/login.ejs hota hai.
router.get("/login", (req, res) => {
    res.render("users/login.ejs");
});
// POST /login: saved redirect URL copy karta hai, Passport Local credentials verify karta hai.
// Failure par Passport flash message ke saath /login bhejta hai; success par saved page ya /listings par redirect.
router.post("/login",
    saveRedirectUrl,
     passport.authenticate("local", { failureFlash: true, failureRedirect: "/login" }), async  (req, res) => {
    // Login success ka one-time message agli rendered page ke liye store karta hai.
    req.flash("success", "Welcome back to Stayora!");
    // IsLoggedIn middleware ne login se pehle URL save kiya ho to wapas wahi bhejta hai.
    let redirectUrl = res.locals.redirectUrl || "/listings";
    res.redirect(redirectUrl);
});
// GET /logout: Passport session se user logout karta hai aur /listings par redirect karta hai.
// Logout error next(err) se Express error handling ko diya jata hai.
router.get("/logout", (req, res,next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        req.flash("success", "Logged out successfully");
        res.redirect("/listings");
    });
});
// User router ko app.js me root path par mount karne ke liye export karta hai.
module.exports = router;
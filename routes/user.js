const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware.js");
router.get("/signup", (req, res) => {
    res.render("users/signup.ejs");//form bheja 
}); 
//ab form ka data save krna hai 
router.post("/signup", 
    wrapAsync(async (req, res) => {
   try{
     let { email, username, password } = req.body;
    let newUser = new User({ email, username });
    let registeredUser = await User.register(newUser, password);
    req.login(registeredUser, (err) => {
        if(err){
            return next(err);
        }
        req.flash("success", "Welcome to Stayora");
    res.redirect("/listings");
    });
    //ye method user model se aata hai jo ki passport local mongoose se aata hai ye password ko hash krke save krta hai alg se kuch nhi savekrn db me autosave krta hai
    
   } catch (e) {
    req.flash("error", e.message);
    res.redirect("/signup");
   }
}));
router.get("/login", (req, res) => {
    res.render("users/login.ejs");
});
router.post("/login",
    saveRedirectUrl,
     passport.authenticate("local", { failureFlash: true, failureRedirect: "/login" }), async  (req, res) => {
    req.flash("success", "Welcome back to Stayora!");
    let redirectUrl = res.locals.redirectUrl || "/listings";
    res.redirect(redirectUrl);
});
router.get("/logout", (req, res,next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        req.flash("success", "Logged out successfully");
        res.redirect("/listings");
    });
});
module.exports = router;
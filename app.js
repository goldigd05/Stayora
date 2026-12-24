// File overview: Express server start karta hai, MongoDB connection, middleware, Passport auth aur routes setup karta hai.
// Is file me main() DB connection function, root/home route, router mounts aur not-found/error middleware hain.
// Ise project ko chalane ke liye `node app.js` se run kiya jata hai; yeh routes/, models/, utils/ aur views/ ko use karta hai.

// Express HTTP server aur routes banane ke liye use hota hai.
const express = require("express");
// Environment configuration load karta hai; actual environment file ko yahan document nahi kiya gaya hai.
require("dotenv").config();
// MongoDB se connection aur Mongoose models ke liye ODM package hai.
const mongoose = require("mongoose");
// Express application instance, jisme settings, middleware aur routes register hote hain.
const app = express();
// Views folder ka absolute path banane ke liye Node.js path helper chahiye.
const path = require("path");
// HTML forms ke POST request ko PUT/DELETE method ke roop me process karne deta hai.
const methodOverride = require("method-override");
// EJS templates me shared layouts aur partials support karta hai.
const ejsMate = require('ejs-mate');
// Central error class; utils/ExpressError.js me define hai aur neeche 404 ke liye use hota hai.
const ExpressError = require("./utils/ExpressError.js");
// NOTE: ejs import yahan directly use nahi hota; templates ko ejsMate engine render karta hai.
const ejs = require("ejs");
// Listing URLs ko handle karne wala router; routes/listing.js me define aur neeche mount hota hai.
const listingsRouter = require("./routes/listing.js");

// Review URLs ko handle karne wala router; routes/review.js me define aur listing URL ke neeche mount hota hai.
const reviewsRouter = require("./routes/review.js");
// User sessions ko requests ke beech yaad rakhne wala middleware package.
const session = require("express-session");
const { MongoStore } = require('connect-mongo');
// Request ke liye ek-baar dikhne wale success/error messages store karta hai.
const flash = require("connect-flash")
// Login state aur authentication lifecycle manage karta hai.
const passport = require("passport");
// Username/password authentication strategy; User model ke saath neeche configure hoti hai.
const LocalStrategy = require("passport-local");
// Signup/login/logout endpoints; routes/user.js me define aur neeche mount hote hain.
const userRouter=require("./routes/user.js");
// Passport ke liye user model; models/user.js me define hai.
const User = require("./models/user.js");
// NOTE: truncate import yahan use nahi hota.
const { truncate } = require("fs");
// Database setup section: connection string read karke MongoDB se connection banaya jata hai.
// MongoDB connection string environment configuration se li jati hai.
const MONGO_URL = process.env.MONGO_URL;

// Database connect hone par success log karta hai; connection fail ho to error log hota hai.
main().then(() => {
    console.log("Connected to db");
})
    .catch((err) => {
        console.log(err);
    });
// App startup ke waqt MongoDB se connect karta hai; connection complete hone par Promise resolve hota hai.
async function main() {
    await mongoose.connect(MONGO_URL);
}
// Database setup ke baad Express views aur request middleware configure hote hain.
// EJS ko view engine set karta hai, taaki res.render() se .ejs templates render hon.
app.set("view engine", "ejs");
// Express ko project ke views folder ka path batata hai.
app.set("views", path.join(__dirname, "views"));
// Form ke URL-encoded fields ko req.body me parse karta hai; routes is data ko padhte hain.
app.use(express.urlencoded({ extended: true }));
// _method query parameter ko PUT/DELETE request method me badalta hai.
app.use(methodOverride("_method"));
// ejsMate ko EJS engine ke roop me register karta hai, layouts/partials ke liye zaroori hai.
app.engine('ejs', ejsMate);
// public/ ke static assets browser ko serve karta hai; routes ke baad rakha ho ya pehle, asset URLs isi se milte hain.
app.use(express.static(path.join(__dirname, "/public")));
// Session ki signing, persistence aur browser cookie options; Passport sessions ko isse pehle initialize nahi karna chahiye.


const store=MongoStore.create({
mongoUrl:MONGO_URL,
crypto:{
    secret:process.env.SECRET
},
touchAfter: 24*3600,
});
store.on("error", () =>{
console.log("ERROR in MONGO SESSION " , err);
});
const sessionOptions = {
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
    }
};


// Request ke liye session banata/restore karta hai; Passport session middleware iske baad chalna zaroori hai.
app.use(session(sessionOptions))
// Flash message storage request/session ke saath attach karta hai; routes iske baad req.flash() use karte hain.
app.use(flash());
// Passport ko Express requests par enable karta hai; passport.session() se pehle aana chahiye.
app.use(passport.initialize());
// Session se logged-in user restore karta hai; session middleware aur initialize() ke baad chalna zaroori hai.
app.use(passport.session());
// Local username/password login ko User model ke authenticate method se jodta hai.
passport.use(new LocalStrategy(User.authenticate()));
// Login ke baad session me user identity serialize karta hai.
passport.serializeUser(User.serializeUser());
// Agli requests me session identity se User document wapas load karta hai.
passport.deserializeUser(User.deserializeUser());

// Har request par flash messages aur current user ko EJS templates ke locals me deta hai.
app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currentUser = req.user;
    next();
    // yaha sari local chijehai jo aag e use krna hai 
});
// GET / par home.ejs render karta hai; browser ko homepage HTML response milta hai.
app.get("/", (req, res) => {
    res.render("home.ejs");
});

// NEW: GET /contact shared layout ke saath static contact page render karta hai; koi form/API data write nahi hota.
app.get("/contact", (req, res) => {
    res.render("contact.ejs");
});






// /listings se shuru hone wale requests listing router routes/listing.js ko bhejta hai.
app.use("/listings", listingsRouter);
// /listings/:id/reviews se shuru hone wale requests review router routes/review.js ko bhejta hai.
app.use("/listings/:id/reviews", reviewsRouter);
// Root-level auth paths jaise /login aur /signup user router routes/user.js ko bhejte hain.
app.use("/", userRouter);
//ab agar uper kisi bhi api se kaam nhi hua to ye chlega agr koi bhi reqest wali url nhi mili random url mili toye chlega 
// Catch-all routing section: upar ke routes me match na hone wali request ko 404 error flow me bhejta hai.
// Baaki sab unmatched methods/URLs ke liye 404 ExpressError banata hai aur error middleware tak bhejta hai.
app.all("/*splat", (req, res, next) => {
    next(new ExpressError(404, "Page Not Found"));
});
// Central error handling section: route/middleware errors ko status code ke saath error page me render karta hai.
// Routes ya middleware se aaye errors ko status code ke saath error.ejs page me render karta hai.
app.use((err, req, res, next) => {
    console.log(err);
    if (res.headersSent) return next(err);
    const { statusCode = 500 } = err;
    res.status(statusCode).render("error.ejs", { err });
});
// Port 3000 par HTTP server shuru karta hai; NOTE: README me port 8080 likha hai, dono jagah ka port alag hai.
app.listen(process.env.PORT || 3000 , () => {
    console.log("Server listening at port  3000");
});

// app.get("/testListing", async (req, res) => {
//     let sampleListing = new Listing({
//         title: "my home ",
//         description: "by near nbcc",
//         price: 12000,
//         location: "UP",
//         country: "India",

//     });
//     await sampleListing.save();
//     console.log("sample saved");
//     res.send("sucessful testing");
// });  //for now we just saved data not show to frontend 




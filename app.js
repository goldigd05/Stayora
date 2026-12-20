const express = require("express");
require("dotenv").config();
const mongoose = require("mongoose");
const app = express();
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require('ejs-mate');
const ExpressError = require("./utils/ExpressError.js");
const ejs = require("ejs");
const listingsRouter = require("./routes/listing.js");

const reviewsRouter = require("./routes/review.js");
const session = require("express-session");
const flash = require("connect-flash")
const passport = require("passport");
const LocalStrategy = require("passport-local");
const userRouter=require("./routes/user.js");
const User = require("./models/user.js");
const { truncate } = require("fs");
//database set up code
const MONGO_URL = process.env.MONGO_URL;


main().then(() => {
    console.log("Connected to db");
})
    .catch((err) => {
        console.log(err);
    });
async function main() {
    await mongoose.connect(MONGO_URL);
}
//databse set up end 
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, "/public")));
const sessionOptions = {
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
    }
}
app.use(session(sessionOptions))
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currentUser = req.user;
    next();
    // yaha sari local chijehai jo aag e use krna hai 
});
app.get("/", (req, res) => {
    res.render("home.ejs");
});


app.use("/listings", listingsRouter);
app.use("/listings/:id/reviews", reviewsRouter);
app.use("/", userRouter);
//ab agar uper kisi bhi api se kaam nhi hua to ye chlega agr koi bhi reqest wali url nhi mili random url mili toye chlega 
//api for all type url request 

// niche ka hander kisis bhi type ka eror aay auper api me to catch res of upcoming req then finds msg and status code then resend to ui 
app.all("/*splat", (req, res, next) => {
    next(new ExpressError(404, "Page Not Found"));
});
app.use((err, req, res, next) => {
    let { statusCode = 500, message = "Something went wrong" } = err;
    res.status(statusCode).render("error.ejs", { err });

    // res.status(statusCode).send(message);
});

app.listen(3000, () => {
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




// File overview: Listing pages aur listing create/read/update/delete endpoints define karta hai.
// Isme validateListing middleware aur /listings, /listings/new, /listings/:id routes hain.
// app.js is router ko /listings prefix par mount karta hai; model models/listing.js aur schema schema.js me define hain.

// Express Router is file ke listing endpoints ko ek module me group karta hai.
const express = require("express");
// Async route errors ko Express error middleware tak forward karta hai; utils/wrapAsync.js me define hai.
const wrapAsync = require("../utils/wrapAsync.js");
// Listing form body ke rules; schema.js me define hai.
// Validation errors ko status code ke saath represent karta hai; utils/ExpressError.js me define hai.
// NOTE: ejs import yahan directly use nahi hota; Express render() templates render karta hai.
const ejs = require("ejs");
// Listing MongoDB model; models/listing.js me define hai.
const Listing = require("../models/listing.js");
// Is module ke sab routes ka router instance.
const router = express.Router();
// Authentication guard; middleware.js me define hai aur protected listing endpoints me use hota hai.
const { isLoggedIn } = require("../middleware.js");
const { isOwner } = require("../middleware.js");
const { validateListing } = require("../middleware.js");
const listingController = require("../controllers/listing.js");

const multer = require("multer");
const {storage}=require("../cloudConfig.js");
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});
// Request body me listing data ko schema.js ke listingSchema se check karta hai.
// Kab chalta hai: POST /listings aur PUT /listings/:id par route handler se pehle.
// Input req.body; valid ho to next(), invalid ho to ExpressError throw karke error page flow me bhejta hai.
// routes/listing.js ke create/update route isi file ke middleware ko use karte hain.

// all product photos  page, all pages here 
// GET /listings: optional q search term se title/location/country match karke li sting index render karta hai.
// Input req.query.q; output listings/index.ejs ko allListings aur q locals ke saath render karta hai.
// app.js router ko /listings par mount karta hai.
router
.route("/")
.get(wrapAsync(listingController.index)) 
.post(isLoggedIn,upload.single("listing[image]"),validateListing,
wrapAsync(listingController.createListing)
);

//just for undderstandigs
// Listing.find({}).then((res) => {   
//     //ye listing name ke collection me jo data ya model ya collection  hai use lekr frotnd ko rner kr rhi hai ye jsut data  import krke pass kr rh hai 
//     console.log(res); 
// });
// GET /listings/new: authenticated user ko naya listing form dikhata hai.
// Input URL path hai; output listings/new.ejs render hota hai, aur isLoggedIn zaroorat par /login redirect karta hai.
router.get("/new",isLoggedIn,  wrapAsync(listingController.renderNewForm));
router.route("/:id")
.get( wrapAsync(listingController.showListing))
.put( isLoggedIn,isOwner,upload.single("listing[image]"),validateListing,wrapAsync(listingController.updateListing)
)
.delete( isLoggedIn,isOwner, wrapAsync(listingController.destroyListing));



// POST /listings: valid form se nayi listing banata hai; login aur validation dono required hain.
// Input req.body.listing aur req.user; saved document ke baad flash success aur /listings redirect response deta hai.

// GET /listings/:id/edit: ID se listing load karke edit form render karta hai.
// Input req.params.id; output listings/edit.ejs + listing, ya missing listing par flash message ke saath /listings redirect.
// NOTE: Database lookup error ko wrapAsync me wrap nahi kiya gaya hai, isliye async error forwarding ka standard helper yahan nahi hai.
router.get("/:id/edit", isLoggedIn,isOwner, wrapAsync(listingController.renderEditForm)
);
// PUT /listings/:id: valid submitted listing fields se record update karta hai.
// Input req.params.id aur req.body.listing; success flash ke baad /listings/:id par redirect karta hai.


// GET /listings/:id: listing, uske review references aur owner details load karke detail page dikhata hai.
// Input req.params.id; output listings/show.ejs ko listing ke saath render karta hai ya missing ID par /listings redirect.
// populate() ObjectId references ko related Review/User documents se replace karta hai.
// NOTE: Is async handler ko wrapAsync se wrap nahi kiya gaya hai aur listing.owner null ho sakta hai.

// DELETE /listings/:id: listing remove karke list page par wapas bhejta hai.
// Input req.params.id; model ka post-hook models/listing.js me associated reviews ko bhi delete karta hai.
// Output success flash aur /listings redirect hai.
// NOTE: Is route me isLoggedIn/owner authorization aur async wrapper nahi laga hai.

// Listing router ko app.js me /listings prefix ke neeche mount karne ke liye export karta hai.
module.exports = router;
// File overview: Listing pages aur listing create/read/update/delete endpoints define karta hai.
// Isme validateListing middleware aur /listings, /listings/new, /listings/:id routes hain.
// app.js is router ko /listings prefix par mount karta hai; model models/listing.js aur schema schema.js me define hain.

// Express Router is file ke listing endpoints ko ek module me group karta hai.
const express = require("express");
// Async route errors ko Express error middleware tak forward karta hai; utils/wrapAsync.js me define hai.
const wrapAsync = require("../utils/wrapAsync.js");
// Listing form body ke rules; schema.js me define hai.
const { listingSchema } = require("../schema.js");
// Validation errors ko status code ke saath represent karta hai; utils/ExpressError.js me define hai.
const ExpressError = require("../utils/ExpressError.js");
// NOTE: ejs import yahan directly use nahi hota; Express render() templates render karta hai.
const ejs = require("ejs");
// Listing MongoDB model; models/listing.js me define hai.
const Listing = require("../models/listing.js");
// Is module ke sab routes ka router instance.
const router = express.Router();
// Authentication guard; middleware.js me define hai aur protected listing endpoints me use hota hai.
const { isLoggedIn } = require("../middleware.js");

// Request body me listing data ko schema.js ke listingSchema se check karta hai.
// Kab chalta hai: POST /listings aur PUT /listings/:id par route handler se pehle.
// Input req.body; valid ho to next(), invalid ho to ExpressError throw karke error page flow me bhejta hai.
// routes/listing.js ke create/update route isi file ke middleware ko use karte hain.
const validateListing = (req, res, next) => {
    let { error } = listingSchema.validate(req.body);
    // body ki chije aur  scheme me jo chije constrian set hai validate kro ki sahi hai ya glt amtch hai ya eror 

    if (error) {
        let errMsg = error.details.map((el) => el.message).join(",")
        // NOTE: errMsg banaya gaya hai par response me use nahi hota; error object hi ExpressError ko diya ja raha hai.
        // NOTE: Joi error object ko message banana simple readable validation text render na kare.
        throw new ExpressError(400, error);
    }
    else {
        next();
    }
    // if (!req.body.Lisiting) {
    //     throw new ExpressError(400, "Send valid data  for listing");
    // }
}
// all product photos  page, all pages here 
// GET /listings: optional q search term se title/location/country match karke listing index render karta hai.
// Input req.query.q; output listings/index.ejs ko allListings aur q locals ke saath render karta hai.
// app.js router ko /listings par mount karta hai.
router.get("/", wrapAsync(async (req, res) => {
    // Search query string hi accept hoti hai; whitespace hata kar empty value ko no-search maana jata hai.
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    // User ke regex-special characters escape hote hain, taaki search plain text jaise behave kare.
    const searchRegex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    // $or me title, location ya country me se kisi bhi field ka match listing ko include karta hai.
    const filter = q
        ? {
            $or: [
                { title: searchRegex },
                { location: searchRegex },
                { country: searchRegex },
            ],
        }
        : {};
    const allListings = await Listing.find(filter);
    res.render("./listings/index.ejs", { allListings, q });
}))
//just for undderstandigs
// Listing.find({}).then((res) => {   
//     //ye listing name ke collection me jo data ya model ya collection  hai use lekr frotnd ko rner kr rhi hai ye jsut data  import krke pass kr rh hai 
//     console.log(res); 
// });
// GET /listings/new: authenticated user ko naya listing form dikhata hai.
// Input URL path hai; output listings/new.ejs render hota hai, aur isLoggedIn zaroorat par /login redirect karta hai.
router.get("/new",isLoggedIn,  async (req, res) => {
    
    res.render("./listings/new.ejs");
});
// POST /listings: valid form se nayi listing banata hai; login aur validation dono required hain.
// Input req.body.listing aur req.user; saved document ke baad flash success aur /listings redirect response deta hai.
router.post("/", validateListing,isLoggedIn, 
    wrapAsync(async (req, res, next) => {


        const newListing = new Listing(req.body.listing);
        //way 1
        // if (!newListing.title) {
        //     throw new ExpressError(400, "Send valid title for listing");
        // }
      // Logged-in user ko listing ka owner reference banata hai; User model models/user.js me defined hai.
      newListing.owner = req.user._id; // Set the owner of the listing to the currently logged-in user
        await newListing.save();
        req.flash("success", "New Listing Created");
        res.redirect("/listings");

    })
);
// GET /listings/:id/edit: ID se listing load karke edit form render karta hai.
// Input req.params.id; output listings/edit.ejs + listing, ya missing listing par flash message ke saath /listings redirect.
// NOTE: Database lookup error ko wrapAsync me wrap nahi kiya gaya hai, isliye async error forwarding ka standard helper yahan nahi hai.
router.get("/:id/edit", isLoggedIn, wrapAsync(async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "This listing does not exist");
        return res.redirect("/listings");
    }
    res.render("./listings/edit.ejs", { listing });

})
);
// PUT /listings/:id: valid submitted listing fields se record update karta hai.
// Input req.params.id aur req.body.listing; success flash ke baad /listings/:id par redirect karta hai.
router.put("/:id",
    validateListing,isLoggedIn, 
    wrapAsync(async (req, res) => {

        let { id } = req.params;
        // NOTE: Update se pehle record ke existence/ownership ka check nahi hai; yeh comment observation hai, behavior change nahi.
        await Listing.findByIdAndUpdate(id, { ...req.body.listing });

        req.flash("success", "listing updated");
        res.redirect(`/listings/${id}`);
    })
);

// GET /listings/:id: listing, uske review references aur owner details load karke detail page dikhata hai.
// Input req.params.id; output listings/show.ejs ko listing ke saath render karta hai ya missing ID par /listings redirect.
// populate() ObjectId references ko related Review/User documents se replace karta hai.
// NOTE: Is async handler ko wrapAsync se wrap nahi kiya gaya hai aur listing.owner null ho sakta hai.
router.get("/:id", async (req, res) => {
    let { id } = req.params;
    // Reviews aur owner ke reference IDs ke bajaye related documents bhi query me fetch karta hai.
    const listing = await Listing.findById(id).populate("reviews").populate("owner");//yaha populate krke reviews aur owner ka data bhi lekr aaya hai jo ki refrence me hai id ke form me to uska data bhi lekr aaya hai
    if (!listing) {
        req.flash("error", "This listing does not exist");
        return res.redirect("/listings");
    }
    //databse se nikal air sb ek varibale me krke aage bhej diya aur vo rende rho bhi gya so cute
    res.render("./listings/show.ejs", { listing });
});
// DELETE /listings/:id: listing remove karke list page par wapas bhejta hai.
// Input req.params.id; model ka post-hook models/listing.js me associated reviews ko bhi delete karta hai.
// Output success flash aur /listings redirect hai.
// NOTE: Is route me isLoggedIn/owner authorization aur async wrapper nahi laga hai.
router.delete("/:id", isLoggedIn, async (req, res) => {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success", "new listing deleted");
    res.redirect("/listings");
});

// Listing router ko app.js me /listings prefix ke neeche mount karne ke liye export karta hai.
module.exports = router;
// File overview: Listing ke andar reviews create aur delete karne ke endpoints aur validation middleware rakhta hai.
// Isme validateReview, POST / aur DELETE /:reviewId routes hain; parent listing ID mergeParams se milti hai.
// app.js ise /listings/:id/reviews par mount karta hai; schemas schema.js aur models models/review.js/listing.js me hain.

// Express Router review endpoints ko ek module me group karta hai.
const express = require("express");
// NOTE: ejs import yahan directly use nahi hota.
const ejs = require("ejs");
// Async errors ko Express error handler tak forward karta hai; utils/wrapAsync.js me defined hai.
const wrapAsync = require("../utils/wrapAsync.js");
// Review validation rules schema.js me define hain.
const { reviewSchema } = require("../schema.js");
// Validation failure ko HTTP status ke saath dikhane wala custom error; utils/ExpressError.js me defined hai.
const ExpressError = require("../utils/ExpressError.js");
// Review MongoDB model; models/review.js me defined hai.
const Review = require("../models/review.js");
// Listing MongoDB model; models/listing.js me defined hai.
const Listing = require("../models/listing.js");
// mergeParams parent route ka :id parameter is child router me available karta hai.
const router = express.Router({ mergeParams: true });

// Request body ke review object ko reviewSchema ke against validate karta hai.
// Kab chalta hai: POST /listings/:id/reviews par review save karne se pehle.
// Valid input par next(); invalid par ExpressError throw hota hai.
const validateReview = (req, res, next) => {
    let { error } = reviewSchema.validate(req.body);
    if (error) {
        let errMsg = error.details.map((el) => el.message).join(",")
        // NOTE: errMsg create hota hai par throw kiye gaye error me use nahi hota.
        // NOTE: Joi error object ko message dene se user-facing error text readable na ho sakta hai.
        throw new ExpressError(400, error);
    }
    else {
        next();
    }
}
// POST /listings/:id/reviews: parent listing me naya review add karta hai.
// Input req.params.id aur req.body.review; saved review ke baad success flash aur listing detail par redirect.
// NOTE: Route me login/ownership middleware nahi hai; listing na milne par listing.reviews access error de sakta hai.
router.post("/", validateReview, wrapAsync(async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);
    // Form data se Review document banata hai; models/review.js me schema defined hai.
    let newReview = new Review(req.body.review);
    // Naye review ka reference listing ke reviews array me jodta hai.
    listing.reviews.push(newReview);
    await newReview.save();
    await listing.save();
    req.flash("success", "new review created");
    res.redirect(`/listings/${id}`);

}));

// DELETE /listings/:id/reviews/:reviewId: listing se review reference hatata hai aur review document delete karta hai.
// Input parent listing ID aur reviewId; output success flash aur listing detail par redirect.
// NOTE: Route me authentication/authorization check nahi hai.
router.delete("/:reviewId", wrapAsync(async (req, res) => {
    let id = req.params.id.trim();
    let reviewId = req.params.reviewId.trim();
    // $pull array se diye gaye reviewId ko remove karta hai; filter me id parent listing ki hai.
    await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } }); //kya kiyA KI PULL KE ACCORDING GIVE REVIEW ARRAYSE ID NIKALO AUR USSE BHEJO UPDAT EKO VO US  ID KI BVALUSE KO DELETE KRENEG ur updat eme jo  id hai vo listing ki id hai vol rha hai  id id ki lisritng me jao uska review aray se ye delete kr do review 
    await Review.findByIdAndDelete(reviewId);
    req.flash("success", "new review deleted");
    res.redirect(`/listings/${id}`);
}))

// Review router ko app.js me parent listing reviews path ke neeche mount karne ke liye export karta hai.
module.exports = router;

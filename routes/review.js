// File overview: Listing ke andar reviews create aur delete karne ke endpoints aur validation middleware rakhta hai.
// Isme validateReview, POST / aur DELETE /:reviewId routes hain; parent listing ID mergeParams se milti hai.
// app.js ise /listings/:id/reviews par mount karta hai; schemas schema.js aur models models/review.js/listing.js me hain.

// Express Router review endpoints ko ek module me group karta hai.
const express = require("express");
// Async errors ko Express error handler tak forward karta hai; utils/wrapAsync.js me defined hai.
const wrapAsync = require("../utils/wrapAsync.js");
// Review validation rules schema.js me define hain.

const { isLoggedIn, isVerified } = require("../middleware.js");
// mergeParams parent route ka :id parameter is child router me available karta hai.
const router = express.Router({ mergeParams: true });
const validateReview = require("../middleware.js").validateReview;
const { isReviewAuthor } = require("../middleware.js");
const reviewController = require("../controllers/review.js");

// Request body ke review object ko reviewSchema ke against validate karta hai.
// Kab chalta hai: POST /listings/:id/reviews par review save karne se pehle.
// Invalid input redirects with a validation message.

// POST /listings/:id/reviews: parent listing me naya review add karta hai.
// Input req.params.id aur req.body.review; saved review ke baad success flash aur listing detail par redirect.
router.post("/", isLoggedIn, isVerified, validateReview, wrapAsync(reviewController.createReview));

// DELETE /listings/:id/reviews/:reviewId: listing se review reference hatata hai aur review document delete karta hai.
// Input parent listing ID aur reviewId; output success flash aur listing detail par redirect.
router.delete("/:reviewId", isLoggedIn, isVerified, isReviewAuthor, wrapAsync(reviewController.deleteReview));

// Review router ko app.js me parent listing reviews path ke neeche mount karne ke liye export karta hai.
module.exports = router;

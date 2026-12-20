// File overview: Joi ke zariye incoming listing aur review form data validate karne ke schemas rakhta hai.
// Isme listingSchema aur reviewSchema exports hain; routes/listing.js aur routes/review.js unhe apne validation middleware me use karte hain.

// Joi request body ke structure aur field rules validate karne ke liye use hota hai.
const Joi = require('joi');

// Listing create/update request ka expected body shape aur validation rules define karta hai.
// Is schema ko routes/listing.js ka validateListing middleware use karta hai.
module.exports.listingSchema = Joi.object({
    listing: Joi.object(
        {
            // Listing ka title string hona aur khaali na hona chahiye.
            title: Joi.string().required(),
            // Listing ka description string hona aur khaali na hona chahiye.
            description: Joi.string().required(),
            // Listing ki location string honi aur dena zaroori hai.
            location: Joi.string().required(),
            // Listing ka country string hona aur dena zaroori hai.
            country: Joi.string().required(),
            // Per-day price integer aur zero ya usse zyada ho sakti hai.
            price: Joi.number().integer().min(0),
            // Image value string ho sakti hai, ya optional/empty value ke liye ""/null bhi allowed hai.
            // NOTE: Listing model image ko nested { url, filename } object rakhta hai, isliye schema aur model ka shape alag ho sakta hai.
            image: Joi.string().allow("", null)
        }
    ).required()
});
// Review create request ka expected body shape aur validation rules define karta hai.
// Is schema ko routes/review.js ka validateReview middleware use karta hai.
module.exports.reviewSchema = Joi.object({
    review: Joi.object(
        {
            // Rating integer hona chahiye aur 1 se 5 ke beech dena zaroori hai.
            rating: Joi.number().integer().min(1).max(5).required(),
            // Review comment string ho aur kam se kam 5 characters ka ho.
            comment: Joi.string().min(5).required(),
        }
    ).required()
});

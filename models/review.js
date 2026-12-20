// File overview: Review documents ka Mongoose schema aur Review model define karta hai.
// Isme comment, rating aur createdAT fields hain; routes/review.js reviews create/delete karta hai.
// models/listing.js ise listing delete hone par us listing ke reviews delete karne ke liye import karta hai.

// Mongoose schema/model definitions ke liye chahiye.
const mongoose = require("mongoose");
// Schema constructor review document ke fields ko define karta hai.
const Schema = mongoose.Schema;
const reviewSchema = new Schema({
    comment: {
        // Review ka text; har review me dena zaroori hai.
        type: String,
        required: true,
    },

    rating:
    {
        // User ka numeric star rating; valid range 1 se 5 hai.
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    createdAT:
    {
        // Review banne ki date/time; Date type me store hota hai.
        type: Date,
        required: true,
        // NOTE: Date.now() yahan schema banate waqt ek baar call hota hai; dynamic default ke liye function reference aam taur par use hota hai.
        default: Date.now()
    },
    author: {
        // Review banane wale User document ka ObjectId reference.
        type: Schema.Types.ObjectId,
        ref: "User",
    },
});
// Schema se Review collection ka model banata hai; routes/review.js aur models/listing.js me import hota hai.
const Review = mongoose.model("Review", reviewSchema);  //yaha se just table struction pass kiye hai bnayaa table and index.js me pass kiya aur uss table me data index.js ne hi  data.js se lekr insert kiya 
// Model ko doosri files me use karne ke liye export karta hai.
module.exports = Review;
// final listing collection jisme data hai proper vo exrt to app.js
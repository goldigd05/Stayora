// File overview: User ka Mongoose model aur Passport Local authentication integration define karta hai.
// Isme email schema field aur passport-local-mongoose plugin hai, jo username/password methods provide karta hai.
// app.js aur routes/user.js is User model ko authentication/register ke liye import karte hain.

// MongoDB document schema aur model banane ke liye Mongoose use hota hai.
const mongoose = require("mongoose");
// Schema constructor User ke fields define karta hai.
const Schema = mongoose.Schema;
// Plugin username/password authentication helpers add karta hai; fallback require package ke export format ke liye hai.
const passportLocalMongoose = require("passport-local-mongoose").default || require("passport-local-mongoose");
const userSchema = new Schema({
    email: {
        // User ka email text; har user ke liye required aur database me unique hona chahiye.
        type: String,
        required: true,
        unique: true
    },
    isAdmin: { type: Boolean, default: false },
    sessionVersion: { type: Number, default: 0 },
});

// User schema me registration/login aur password handling ke methods add karta hai.
userSchema.plugin(passportLocalMongoose);

// User model ko export karta hai; app.js Passport serialization me aur routes/user.js signup me ise use karte hain.
module.exports = mongoose.model('User', userSchema);
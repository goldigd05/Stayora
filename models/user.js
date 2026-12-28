// File overview: User ka Mongoose model aur Passport Local authentication integration define karta hai.
// Isme email schema field aur passport-local-mongoose plugin hai, jo username/password methods provide karta hai.
// app.js aur routes/user.js is User model ko authentication/register ke liye import karte hain.

// MongoDB document schema aur model banane ke liye Mongoose use hota hai.
const mongoose = require("mongoose");
// Schema constructor User ke fields define karta hai.
const Schema = mongoose.Schema;
// Plugin username/password authentication helpers add karta hai; fallback require package ke export format ke liye hai.
const passportLocalMongoose = require("passport-local-mongoose").default || require("passport-local-mongoose");
const { encrypt, decrypt } = require("../utils/fieldCrypto.js");
const userSchema = new Schema({
    email: {
        // User ka email text; har user ke liye required aur database me unique hona chahiye.
        type: String,
        required: true,
        unique: true
    },
    fullName: { type: String, trim: true, maxlength: 100 },
    // phone aur address encrypt hote hain; format ki jaanch schema.js (Joi) karta hai
    phone: { type: String, trim: true, set: encrypt, get: decrypt },
    profession: { type: String, trim: true, maxlength: 80 },
    city: { type: String, trim: true, maxlength: 100 },
    state: { type: String, trim: true, maxlength: 100 },
    addressLine: { type: String, trim: true, set: encrypt, get: decrypt },
    profilePhoto: {
        url: { type: String },
        filename: { type: String },
    },
    isVerified: { type: Boolean },
    verificationTokenHash: { type: String, select: false },
    verificationTokenExpiresAt: { type: Date, select: false },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetTokenExpiresAt: { type: Date, select: false },
    wishlist: [{ type: Schema.Types.ObjectId, ref: "Listing" }],
    isAdmin: { type: Boolean, default: false },
    sessionVersion: { type: Number, default: 0 },
}, { timestamps: true });

// User schema me registration/login aur password handling ke methods add karta hai.
// 10 galat password ke baad account 15 minute ke liye lock
userSchema.plugin(passportLocalMongoose, {
    limitAttempts: true,
    maxAttempts: 10,
    // Login ke beech koi wait nahi; warna purane accounts ka pehla login fail hota hai
    maxInterval: -1,
    unlockInterval: 15 * 60 * 1000,
    errorMessages: {
        TooManyAttemptsError: "Too many wrong attempts. Try again in 15 minutes or reset your password.",
    },
});

// User model ko export karta hai; app.js Passport serialization me aur routes/user.js signup me ise use karte hain.
module.exports = mongoose.model('User', userSchema);
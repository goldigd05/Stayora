// File overview: MongoDB se connect karke sample listings se database seed/initialize karta hai.
// Isme main() connection function aur initDB() data reset/insert function hain; init/data.js se sample rows aur models/listing.js ka Listing model use hota hai.
// Ise manually `node init/index.js` se run kiya jata hai; app.js ise import nahi karta.

// Mongoose MongoDB connection aur Listing model ke saath interaction ke liye chahiye.
const mongoose = require("mongoose");

// Sample listings init/data.js me defined hain; yahan unhe database me insert kiya jata hai.
let initData = require("./data.js");
// .env ka path resolve karke dotenv ko seed script se environment configuration padhne ke liye batata hai.
const path = require("path");
require("dotenv").config({path: path.resolve(__dirname, "../.env")}); // Load environment variables from .env file
// Seeded documents ka Mongoose model; models/listing.js me define hai.
const Listing = require("../models/listing.js");
// Seed database setup section: MongoDB connection ke liye configuration value leta hai.
// Database connection URL environment configuration se milta hai.
const MONGO_URL = process.env.MONGO_URL;
// Connection success/error ko log karta hai, phir seed function alag se run hota hai.
main().then(() => {
    console.log("Connected to db");
})
    .catch((err) => {
        console.log(err);
    });
// Seed script start hone par MongoDB se connection banata hai.
async function main() {
    await mongoose.connect(MONGO_URL);
}
// Connection setup ke baad neeche database collection ko sample rows se initialize kiya jata hai.

// Collection ke purane listings hata kar sample dataset insert karta hai; is function ko file ke end me ek baar call kiya gaya hai.
const initDB = async () => {
    // NOTE: Yeh command database ke tamam Listing documents delete karti hai; ise sirf intentional full reseed ke waqt run karein.
    await Listing.deleteMany({});  //phle sb delete kro then 
    initData.data = initData.data.map((obj) => {
        const listingData = { ...obj };
        return {
            ...listingData,
            // NOTE: Yeh fixed owner ID environment-specific hai; seed data me valid User ID hona zaroori hai.
            owner: "6b12f7ad8bc5904dcae17a00",
        };
    });
  
    await Listing.insertMany(initData.data);  //all data inserted  here from importing data from data.js
    //ab vo data  isme hai jo humne alg sead don kiya hai 
    console.log("data initialized");
};
initDB();
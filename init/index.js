const mongoose = require("mongoose");

let initData = require("./data.js");
const path = require("path");
require("dotenv").config({path: path.resolve(__dirname, "../.env")}); // Load environment variables from .env file
//databse setup code 
const Listing = require("../models/listing.js");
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

//db setup ends
//db initialize with existing data
const initDB = async () => {
    await Listing.deleteMany({});  //phle sb delete kro then 
    initData.data=initData.data.map((obj) => ({
            ...obj,
           owner: "6b12f7ad8bc5904dcae17a00" // Replace with the actual user ID you want to set as the owner
    }));
  
    await Listing.insertMany(initData.data);  //all data inserted  here from importing data from data.js
    //ab vo data  isme hai jo humne alg sead don kiya hai 
    console.log("data initialized");
};
initDB();
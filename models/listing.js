// File overview: Listing ke liye MongoDB/Mongoose schema aur model define karta hai.
// Isme title, description, image, price, location, country, reviews aur owner fields hain, saath hi delete post-hook hai.
// routes/listing.js aur init/index.js Listing model import karte hain; routes/review.js bhi listing ke reviews update karta hai.

// Mongoose schema aur model banane ke liye use hota hai.
const mongoose = require("mongoose");
// Schema constructor ko chhote naam se use karke neeche document structure define hota hai.
const Schema = mongoose.Schema;
// Review model; models/review.js me define hai aur listing delete hone par related reviews saaf karne ke kaam aata hai.
const Review = require("./review.js");
const { string } = require("joi");
const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e";
//ek listing me kya kya proper hogi kaya kya item hoa vo chij yaha implenet hai kya lsit ki chije rkhini hai db mwe
const listingSchema = new Schema({
  title: {
    // Listing ka naam/title text ke roop me store hota hai aur required hai.
    type: String,
    required: true,
  },
  description: {
    // Listing ka detail text store karta hai.
    type: String,
  },
  image: {
    filename: { type: String, default: "listingimage" },
    url: {
      type: String,
      default: DEFAULT_IMAGE,
      set: (v) => (v === "" ? DEFAULT_IMAGE : v),
    },
  },
  //set taki image user ne di pr kahli hai link uska bn hi nhi paya to ye use ,,default me jo agr koi image den ahi bhul jyae kkoi upload hi na ho to ye dikhana
  // Listing ka per-day price number ke roop me store karta hai.
  price: Number,
  // Property ka location/destination text.
  location: String,
  // Property kis country me hai, uska text.
  country: String,
  // Is listing ke Review documents ke ObjectId references ki array.
  reviews: [
    {
      type: Schema.Types.ObjectId, //id save kr rhe hai
      ref: "Review", //refrence le rhe hai
    },
  ],
  // Listing banane wale User document ka ObjectId reference.
  owner: {
    type: Schema.Types.ObjectId,//ye user ka id save kr rha hai jo aaya  hai file me jb user signup krta hai to uska id save ho jata hai aur ye owner me save ho jata hai
    ref: "User",
  },
 geometry: {
    type: {
        type: String,
        enum: ["Point"],
    },
    coordinates: {
        type: [Number],
    },
},
});
// findOneAndDelete operation ke baad chalta hai, taaki listing ke saath uske reviews bhi remove ho jaayen.
// `listing` deleted document hai; reviews ki IDs se Review collection me matching records delete hote hain.
// Is post-hook ka trigger routes/listing.js ke delete route me Listing.findByIdAndDelete() hai.
listingSchema.post("findOneAndDelete", async (listing) => {
  if (listing) {
    // $in un sab review IDs ko match karta hai jo deleted listing ke reviews array me the.
    await Review.deleteMany({ _id: { $in: listing.reviews } });
  } //ab jb kdbi findOne and delte cla  hoga ye fun chlega aur aise kaam hoga
});
// Schema se Listing model/collection banata hai; model routes/listing.js aur init/index.js me use hota hai.
const Listing = mongoose.model("Listing", listingSchema); //yaha se just table struction pass kiye hai bnayaa table and index.js me pass kiya aur uss table me data index.js ne hi  data.js se lekr insert kiya
// Model ko doosri files me import karne ke liye export karta hai.
module.exports = Listing;
// final listing collection jisme data hai proper vo exrt to app.js

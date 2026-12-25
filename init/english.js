const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const mongoose = require("mongoose");
const Listing = require("../models/listing.js");

// title: [description, bestTime, timing, howToReach, safetyTip]
const text = {
  "Golden Temple": ["The holiest Sikh gurdwara, set in the middle of a sacred pool.", "October to March", "Open almost all day", "Auto or e-rickshaw from Amritsar station", "Cover your head and keep your belongings safe in crowds"],
  "Taj Mahal": ["The famous white marble mausoleum in Agra.", "October to March", "Sunrise to sunset, closed on Friday", "Auto or taxi from Agra Cantt station", "Buy tickets only from the official counter or website"],
  "Valley of Flowers": ["A mountain valley covered with wild flowers.", "July to September", "Entry during daytime only", "Trek from Govindghat to Ghangaria, then to the valley", "Check the weather and wear good shoes"],
  "Manali": ["A hill station with mountains, a river and snow.", "March to June", "Open all day", "Overnight bus from Delhi", "Roads can close in winter"],
  "Palolem Beach": ["A calm and beautiful beach in South Goa.", "November to February", "Open all day", "Auto from Canacona station", "Do not swim in deep water without a lifeguard"],
  "National Museum": ["A large collection of objects from India's history.", "All year", "10 AM to 6 PM, closed on Monday", "Near Central Secretariat metro station", "Avoid carrying large bags"],
  "Johari Bazaar": ["An old market known for jewellery and clothes.", "October to March", "Daytime and evening", "Walk from Badi Chaupar metro station", "Bargain politely and watch your belongings"],
  "India Gate": ["A war memorial with open lawns around it.", "October to March", "Open all day", "Auto from Central Secretariat metro station", "Watch your belongings in the evening crowd"],
};

(async () => {
  await mongoose.connect(process.env.MONGO_URL);
  for (const [title, [description, bestTime, timing, howToReach, safetyTip]] of Object.entries(text)) {
    const r = await Listing.updateOne({ title }, { description, bestTime, timing, howToReach, safetyTip });
    console.log(title, r.matchedCount ? "updated" : "not found");
  }
  await mongoose.disconnect();
})();
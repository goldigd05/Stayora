const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const mongoose = require("mongoose");
const Listing = require("../models/listing.js");
const User = require("../models/user.js");
const { data } = require("./data.js");

const initDB = async () => {
  await mongoose.connect(process.env.MONGO_URL);

  // Kis user ko in places ka owner banana hai: node init/index.js <username>
  const owner = await User.findOne({ username: process.argv[2] });
  if (!owner) throw new Error("User nahi mila. Aise chalao: node init/index.js apna_username");

  // Delete se pehle purani listings ka backup
  const old = await Listing.find().lean();
  fs.writeFileSync(path.join(__dirname, "backup.json"), JSON.stringify(old, null, 2));
  console.log(`${old.length} purani listings ka backup ban gaya`);

  await Listing.deleteMany({});
  // price purane pages ke liye chahiye, isliye ticket jitna rakha hai.
  await Listing.insertMany(data.map((d) => ({ ...d, price: d.ticket, owner: owner._id })));
  console.log(`${data.length} places added`);
};

initDB()
  .catch((err) => console.log(err.message))
  .finally(() => mongoose.disconnect());
// Purane users ka plain phone/address encrypt karta hai. Ek baar chalao:
//   node scripts/encrypt-existing.js
// Pehle database ka backup lo. DATA_KEY wahi honi chahiye jo Render par hai.
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/user.js");
const { encrypt, PREFIX } = require("../utils/fieldCrypto.js");

(async () => {
  if (!process.env.DATA_KEY) throw new Error("Set DATA_KEY in .env first");
  await mongoose.connect(process.env.MONGO_URL);
  let updated = 0;
  // collection se seedha padhte hain taaki asli saved value mile
  for await (const user of User.collection.find({})) {
    const changes = {};
    for (const field of ["phone", "addressLine"]) {
      if (user[field] && !user[field].startsWith(PREFIX)) changes[field] = encrypt(user[field]);
    }
    if (Object.keys(changes).length) {
      await User.collection.updateOne({ _id: user._id }, { $set: changes });
      updated += 1;
    }
  }
  console.log(`Encrypted details for ${updated} user(s)`);
  await mongoose.disconnect();
})().catch(async (err) => {
  console.error(err.message);
  await mongoose.disconnect();
  process.exit(1);
});
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");

const email = process.argv[2];

if (!email) {
  console.error("Upotreba: node src/scripts/setAdmin.js <email>");
  process.exit(1);
}

mongoose
  .connect(process.env.MONGODB_URI)
  .then(async () => {
    const user = await User.findOneAndUpdate(
      { email: email.toLowerCase() },
      { role: "admin" },
      { new: true }
    );

    if (!user) {
      console.error(`Korisnik sa emailom ${email} nije pronadjen.`);
    } else {
      console.log(`Korisnik ${user.email} je sada administrator.`);
    }

    await mongoose.disconnect();
  })
  .catch((error) => {
    console.error("Greska:", error.message);
    process.exit(1);
  });

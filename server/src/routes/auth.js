const express = require("express");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const validate = require("../middleware/validate");
const {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} = require("../validation/schemas");

const router = express.Router();

function signToken(user) {
  return jwt.sign({ uid: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

router.post("/register", validate(registerSchema), async (req, res) => {
  const { name, username, email, password } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(409).json({ message: "Korisnik sa ovim emailom vec postoji." });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    email,
    passwordHash,
    name: name || "",
    username: username || email.split("@")[0],
  });

  res.status(201).json({ token: signToken(user), user: user.toPublicJSON() });
});

router.post("/login", validate(loginSchema), async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: (email || "").toLowerCase() });

  if (!user || !(await bcrypt.compare(password || "", user.passwordHash))) {
    return res.status(401).json({ message: "Neuspesna prijava. Proveri email i sifru." });
  }

  res.json({ token: signToken(user), user: user.toPublicJSON() });
});

router.post("/forgot-password", validate(forgotPasswordSchema), async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: (email || "").toLowerCase() });

  if (user) {
    const rawToken = crypto.randomBytes(32).toString("hex");
    user.resetTokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    user.resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    const resetLink = `${process.env.CLIENT_URL || "http://localhost:5173"}/reset-sifre/${rawToken}`;
    console.log(`[password reset] Link za ${user.email}: ${resetLink}`);
  }

  res.json({ message: "Ako nalog postoji, link za reset sifre je generisan." });
});

router.post("/reset-password/:token", validate(resetPasswordSchema), async (req, res) => {
  const { password } = req.body;

  const tokenHash = crypto.createHash("sha256").update(req.params.token).digest("hex");
  const user = await User.findOne({
    resetTokenHash: tokenHash,
    resetTokenExpires: { $gt: new Date() },
  });

  if (!user) {
    return res.status(400).json({ message: "Link za reset sifre je nevazeci ili je istekao." });
  }

  user.passwordHash = await bcrypt.hash(password, 10);
  user.resetTokenHash = null;
  user.resetTokenExpires = null;
  await user.save();

  res.json({ message: "Sifra je uspesno promenjena." });
});

module.exports = router;

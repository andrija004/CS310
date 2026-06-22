const express = require("express");
const authenticate = require("../middleware/auth");
const User = require("../models/User");

const router = express.Router();

router.get("/me", authenticate, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: "Korisnik nije pronadjen." });
  res.json(user.toPublicJSON());
});

router.put("/me", authenticate, async (req, res) => {
  const { name, username, avatar } = req.body;
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: "Korisnik nije pronadjen." });

  if (name !== undefined) user.name = name;
  if (username !== undefined) user.username = username;
  if (avatar !== undefined) user.avatar = avatar;

  await user.save();
  res.json(user.toPublicJSON());
});

module.exports = router;

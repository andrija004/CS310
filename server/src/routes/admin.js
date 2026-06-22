const express = require("express");
const { authenticate, requireAdmin } = require("../middleware/auth");
const User = require("../models/User");
const Event = require("../models/Event");

const router = express.Router();

router.use(authenticate, requireAdmin);

router.get("/users", async (req, res) => {
  const users = await User.find();
  res.json(users.map((user) => user.toPublicJSON()));
});

router.delete("/users/:id", async (req, res) => {
  if (req.params.id === req.userId) {
    return res.status(400).json({ message: "Ne mozes obrisati sopstveni nalog." });
  }

  const user = await User.findByIdAndDelete(req.params.id).catch(() => null);
  if (!user) return res.status(404).json({ message: "Korisnik nije pronadjen." });

  res.json({ message: "Korisnik je obrisan." });
});

router.put("/users/:id/role", async (req, res) => {
  const { role } = req.body;
  if (!["user", "admin"].includes(role)) {
    return res.status(400).json({ message: "Nevazeca rola." });
  }

  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).catch(() => null);
  if (!user) return res.status(404).json({ message: "Korisnik nije pronadjen." });

  res.json(user.toPublicJSON());
});

router.get("/events", async (req, res) => {
  const events = await Event.find().sort({ createdAt: -1 });
  res.json(events.map((event) => event.toPublicJSON()));
});

module.exports = router;

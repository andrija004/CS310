const express = require("express");
const authenticate = require("../middleware/auth");
const Event = require("../models/Event");
const User = require("../models/User");

const router = express.Router();

router.get("/", async (req, res) => {
  const events = await Event.find().sort({ createdAt: -1 });
  res.json(events.map((event) => event.toPublicJSON()));
});

router.get("/:id", async (req, res) => {
  const event = await Event.findById(req.params.id).catch(() => null);
  if (!event) return res.status(404).json({ message: "Dogadjaj nije pronadjen." });
  res.json(event.toPublicJSON());
});

router.post("/", authenticate, async (req, res) => {
  const { title, description, movieTitle, genre, eventDate, eventTime, location, maxGuests, imageUrl } = req.body;

  if (!title || !movieTitle || !eventDate || !eventTime || !location || !maxGuests) {
    return res.status(400).json({ message: "Nedostaju obavezna polja dogadjaja." });
  }

  const event = await Event.create({
    hostId: req.userId,
    title,
    description,
    movieTitle,
    genre,
    eventDate,
    eventTime,
    location,
    maxGuests,
    imageUrl,
    participants: [],
  });

  res.status(201).json(event.toPublicJSON());
});

router.put("/:id", authenticate, async (req, res) => {
  const event = await Event.findById(req.params.id).catch(() => null);
  if (!event) return res.status(404).json({ message: "Dogadjaj nije pronadjen." });
  if (event.hostId !== req.userId) {
    return res.status(403).json({ message: "Samo organizator moze izmeniti dogadjaj." });
  }

  const fields = ["title", "description", "movieTitle", "genre", "eventDate", "eventTime", "location", "maxGuests", "imageUrl"];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) event[field] = req.body[field];
  });
  event.updatedAt = Date.now();

  await event.save();
  res.json(event.toPublicJSON());
});

router.delete("/:id", authenticate, async (req, res) => {
  const event = await Event.findById(req.params.id).catch(() => null);
  if (!event) return res.status(404).json({ message: "Dogadjaj nije pronadjen." });
  if (event.hostId !== req.userId) {
    return res.status(403).json({ message: "Samo organizator moze obrisati dogadjaj." });
  }

  await event.deleteOne();
  res.json({ message: "Dogadjaj je obrisan." });
});

router.post("/:id/join", authenticate, async (req, res) => {
  const event = await Event.findById(req.params.id).catch(() => null);
  if (!event) return res.status(404).json({ message: "Dogadjaj nije pronadjen." });

  if (event.hostId === req.userId) {
    return res.status(400).json({ message: "Organizator ne moze da se prijavi na svoj dogadjaj." });
  }
  if (event.participants.some((p) => p.uid === req.userId)) {
    return res.status(409).json({ message: "Vec si prijavljen/a na ovaj dogadjaj." });
  }
  if (event.participants.length >= event.maxGuests) {
    return res.status(409).json({ message: "Nema slobodnih mesta." });
  }

  const user = await User.findById(req.userId);
  event.participants.push({
    uid: req.userId,
    name: user?.name || "",
    email: user?.email || "",
    joinedAt: Date.now(),
  });

  await event.save();
  res.json(event.toPublicJSON());
});

router.post("/:id/leave", authenticate, async (req, res) => {
  const event = await Event.findById(req.params.id).catch(() => null);
  if (!event) return res.status(404).json({ message: "Dogadjaj nije pronadjen." });

  event.participants = event.participants.filter((p) => p.uid !== req.userId);
  await event.save();
  res.json(event.toPublicJSON());
});

module.exports = router;

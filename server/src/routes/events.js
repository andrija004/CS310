const express = require("express");
const { authenticate } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { createEventSchema, updateEventSchema } = require("../validation/schemas");
const Event = require("../models/Event");
const User = require("../models/User");

async function isAdmin(userId) {
  const user = await User.findById(userId);
  return user?.role === "admin";
}

const router = express.Router();

const SORTABLE_FIELDS = ["createdAt", "eventDate", "title", "maxGuests"];

router.get("/", async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 100);
  const sortField = SORTABLE_FIELDS.includes(req.query.sort) ? req.query.sort : "createdAt";
  const sortOrder = req.query.order === "asc" ? 1 : -1;

  const [events, total] = await Promise.all([
    Event.find()
      .sort({ [sortField]: sortOrder })
      .skip((page - 1) * limit)
      .limit(limit),
    Event.countDocuments(),
  ]);

  res.json({
    events: events.map((event) => event.toPublicJSON()),
    total,
    page,
    limit,
    totalPages: Math.max(Math.ceil(total / limit), 1),
  });
});

router.get("/:id", async (req, res) => {
  const event = await Event.findById(req.params.id).catch(() => null);
  if (!event) return res.status(404).json({ message: "Dogadjaj nije pronadjen." });
  res.json(event.toPublicJSON());
});

router.post("/", authenticate, validate(createEventSchema), async (req, res) => {
  const { title, description, movieTitle, genre, eventDate, eventTime, location, maxGuests, imageUrl } = req.body;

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

router.put("/:id", authenticate, validate(updateEventSchema), async (req, res) => {
  const event = await Event.findById(req.params.id).catch(() => null);
  if (!event) return res.status(404).json({ message: "Dogadjaj nije pronadjen." });
  if (event.hostId !== req.userId && !(await isAdmin(req.userId))) {
    return res.status(403).json({ message: "Samo organizator ili administrator moze izmeniti dogadjaj." });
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
  if (event.hostId !== req.userId && !(await isAdmin(req.userId))) {
    return res.status(403).json({ message: "Samo organizator ili administrator moze obrisati dogadjaj." });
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

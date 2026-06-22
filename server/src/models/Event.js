const mongoose = require("mongoose");

const participantSchema = new mongoose.Schema(
  {
    uid: { type: String, required: true },
    name: { type: String, default: "" },
    email: { type: String, default: "" },
    joinedAt: { type: Number, default: () => Date.now() },
  },
  { _id: false }
);

const eventSchema = new mongoose.Schema({
  hostId: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, default: "" },
  movieTitle: { type: String, required: true },
  genre: { type: String, default: "" },
  eventDate: { type: String, required: true },
  eventTime: { type: String, required: true },
  location: { type: String, required: true },
  maxGuests: { type: Number, required: true },
  imageUrl: { type: String, default: "" },
  participants: { type: [participantSchema], default: [] },
  createdAt: { type: Number, default: () => Date.now() },
  updatedAt: { type: Number, default: null },
});

eventSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    id: this._id.toString(),
    hostId: this.hostId,
    title: this.title,
    description: this.description,
    movieTitle: this.movieTitle,
    genre: this.genre,
    eventDate: this.eventDate,
    eventTime: this.eventTime,
    location: this.location,
    maxGuests: this.maxGuests,
    imageUrl: this.imageUrl,
    participants: this.participants,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

module.exports = mongoose.model("Event", eventSchema);

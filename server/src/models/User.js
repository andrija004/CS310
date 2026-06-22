const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["user", "admin"], default: "user" },
  name: { type: String, default: "" },
  username: { type: String, default: "" },
  avatar: { type: String, default: "" },
  resetTokenHash: { type: String, default: null },
  resetTokenExpires: { type: Date, default: null },
  createdAt: { type: Number, default: () => Date.now() },
});

userSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    uid: this._id.toString(),
    email: this.email,
    role: this.role,
    name: this.name,
    username: this.username,
    avatar: this.avatar,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model("User", userSchema);

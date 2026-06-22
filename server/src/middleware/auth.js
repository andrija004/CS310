const jwt = require("jsonwebtoken");
const User = require("../models/User");

function authenticate(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "Nedostaje token za autentikaciju." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.uid;
    next();
  } catch {
    return res.status(401).json({ message: "Nevazeci ili istekao token." });
  }
}

async function requireAdmin(req, res, next) {
  const user = await User.findById(req.userId);
  if (!user || user.role !== "admin") {
    return res.status(403).json({ message: "Pristup dozvoljen samo administratorima." });
  }
  req.userRole = user.role;
  next();
}

module.exports = { authenticate, requireAdmin };

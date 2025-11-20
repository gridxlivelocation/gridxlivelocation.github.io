import jwt from "jsonwebtoken";

const SECRET = process.env.ENCRYPTION_SECRET;

// Create signed token with expiry
export function generateToken(payload, expiresIn = "10m") {
  return jwt.sign(payload, SECRET, { expiresIn });
}

// Verify token
export function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET);
  } catch (err) {
    return null; // expired or invalid
  }
}

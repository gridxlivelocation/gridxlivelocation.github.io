import crypto from "crypto";

const SECRET = process.env.ENCRYPTION_SECRET;

// 32-byte key required for AES-256
if (!SECRET || SECRET.length !== 32) {
  throw new Error("ENCRYPTION_SECRET must be 32 characters long");
}

const ALGO = "aes-256-gcm";

/**
 * Encrypt JSON payload into a secure token
 */
export function encrypt(payload) {
  const iv = crypto.randomBytes(16); // Initialization vector
  const cipher = crypto.createCipheriv(ALGO, Buffer.from(SECRET), iv);

  const json = JSON.stringify(payload);
  let encrypted = cipher.update(json, "utf8", "base64");
  encrypted += cipher.final("base64");

  const authTag = cipher.getAuthTag().toString("base64");

  // token = iv : authTag : ciphertext
  return `${iv.toString("base64")}:${authTag}:${encrypted}`;
}

/**
 * Decrypt token back into JSON payload
 */
export function decrypt(token) {
  const parts = token.split(":");
  if (parts.length !== 3) throw new Error("Invalid token format");

  const [ivStr, authTagStr, encryptedStr] = parts;

  const iv = Buffer.from(ivStr, "base64");
  const authTag = Buffer.from(authTagStr, "base64");

  const decipher = crypto.createDecipheriv(ALGO, Buffer.from(SECRET), iv);
  decipher.setAuthTag(authTag);

  let decrypted = decipher.update(encryptedStr, "base64", "utf8");
  decrypted += decipher.final("utf8");

  return JSON.parse(decrypted);
}

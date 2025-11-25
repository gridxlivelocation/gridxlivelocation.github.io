import crypto from "crypto";

const SECRET = process.env.ENCRYPTION_SECRET;

// Base62 encoding
const base62chars =
  "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

function toBase62(buffer) {
  let num = BigInt("0x" + buffer.toString("hex"));
  let out = "";
  if (num === 0n) return base62chars[0]; // Handle zero separately
  while (num > 0n) {
    out += base62chars[num % 62n];
    num /= 62n;
  }
  return out.split('').reverse().join(''); // Reverse to get correct order
}

function fromBase62(base62String) {
  let num = 0n;
  for (let char of base62String) {
    const index = base62chars.indexOf(char);
    if (index === -1) {
      throw new Error("Invalid base62 character: " + char);
    }
    num = num * 62n + BigInt(index);
  }

  let hexString = num.toString(16);
  // Add leading zero if hex string has odd length
  if (hexString.length % 2 !== 0) {
    hexString = '0' + hexString;
  }

  // Handle empty string case for Buffer.from
  if (hexString === '') {
      return Buffer.from([]);
  }

  return Buffer.from(hexString, 'hex');
}

export function createToken(powerpod_id, ttlSeconds = 300) {
  const expiry = Math.floor(Date.now() / 1000) + ttlSeconds;

  const payload = `${powerpod_id}|${expiry}`;

  const sig = crypto
    .createHmac("sha256", SECRET)
    .update(payload)
    .digest();

  const shortSig = toBase62(sig).slice(0, 6);

  const finalString = `${payload}|${shortSig}`;
  return toBase62(Buffer.from(finalString, "utf8"));
}

export function verifyToken(token) {
  try {
    console.log("Verify Token - Received token:", token);
    const buffer = fromBase62(token);
    console.log("Verify Token - Decoded buffer raw:", buffer);
    const decoded = buffer.toString("utf8");
    console.log("Verify Token - Decoded string:", decoded); // Added log

    const parts = decoded.split("|");
    console.log("Verify Token - Decoded parts:", parts);
    if (parts.length !== 3) {
      console.log("Verify Token - Incorrect number of parts. Expected 3, got:", parts.length); // Modified log
      return null;
    }

    const [powerpod_id, expiry, sig] = parts;
    console.log("Verify Token - powerpod_id:", powerpod_id, "expiry:", expiry, "sig:", sig);

    const currentTime = Date.now() / 1000; // Added variable for clarity
    console.log("Verify Token - Current time:", currentTime, "Expiry time:", Number(expiry)); // Added log
    if (currentTime > Number(expiry)) {
      console.log("Verify Token - Token expired");
      return null;
    }

    const payload = `${powerpod_id}|${expiry}`;
    const expectedSig = toBase62(
      crypto.createHmac("sha256", SECRET).update(payload).digest()
    ).slice(0, 6);
    console.log("Verify Token - Expected signature:", expectedSig);
    console.log("Verify Token - Actual signature from token:", sig); // Added log

    if (sig !== expectedSig) {
      console.log("Verify Token - Signature mismatch");
      return null;
    }

    return { powerpod_id };
  } catch (e) {
    console.error("Verify Token - Error in verifyToken:", e);
    return null;
  }
}

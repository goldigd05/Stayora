// Phone aur address database me encrypt karke rakhta hai (AES-256-GCM).
// DATA_KEY na ho to values pehle jaisi (plain) save hoti hain.
const crypto = require("crypto");
const PREFIX = "enc:v1:";

const getKey = () => {
  const value = process.env.DATA_KEY;
  if (!value) return null;
  if (!/^[0-9a-f]{64}$/i.test(value)) throw new Error("DATA_KEY must be 64 hex characters");
  return Buffer.from(value, "hex");
};
getKey(); // galat key ho to app start hote hi pata chale

module.exports.PREFIX = PREFIX;

module.exports.encrypt = (value) => {
  const key = getKey();
  if (!key || !value) return value;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([cipher.update(String(value), "utf8"), cipher.final()]);
  return PREFIX + Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64");
};

module.exports.decrypt = (value) => {
  if (typeof value !== "string" || !value.startsWith(PREFIX)) return value;
  try {
    const raw = Buffer.from(value.slice(PREFIX.length), "base64");
    const decipher = crypto.createDecipheriv("aes-256-gcm", getKey(), raw.subarray(0, 12));
    decipher.setAuthTag(raw.subarray(12, 28));
    return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8");
  } catch {
    console.error("Could not decrypt a field. Check DATA_KEY.");
    return "";
  }
};
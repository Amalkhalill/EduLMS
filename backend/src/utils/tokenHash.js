const crypto = require("crypto");

// DB mein token ka SHA-256 hash rakha jata hai. Asli token sirf email link
// ya cookie mein hota hai. Lookup ke waqt incoming token ko hash karte hain.
const hashToken = (token) =>
  crypto.createHash("sha256").update(String(token)).digest("hex");

module.exports = hashToken;
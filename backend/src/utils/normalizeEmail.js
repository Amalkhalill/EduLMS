// Email ko hamesha trim + lowercase karta hai.
// DB mein emails lowercase store hote hain (users_email_lower_unique).
const normalizeEmail = (value) =>
  String(value ?? "").trim().toLowerCase();

module.exports = normalizeEmail;
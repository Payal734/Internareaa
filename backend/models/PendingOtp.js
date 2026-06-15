const mongoose = require('mongoose');

/* OTPs stored in DB so they survive server restarts. TTL index auto-deletes after 5 min. */
const pendingOtpSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  code:  { type: String, required: true },
  createdAt: { type: Date, default: Date.now, expires: 300 }, /* 300s = 5 min TTL */
});

module.exports = mongoose.model('PendingOtp', pendingOtpSchema);

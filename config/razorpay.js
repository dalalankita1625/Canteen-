const Razorpay = require("razorpay");

/** Lazily create client so the API can start without Razorpay keys (cash orders still work). */
function getRazorpay() {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret) return null;
  return new Razorpay({ key_id, key_secret });
}

module.exports = getRazorpay;

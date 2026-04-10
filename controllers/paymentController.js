const getRazorpay = require("../config/razorpay");
const crypto = require("crypto");
const Order = require("../models/Order");
const User = require("../models/User");

// POST /api/payment/create-order
// Creates a Razorpay order — call this before opening the payment popup
const createPaymentOrder = async (req, res) => {
  try {
    const razorpay = getRazorpay();
    if (!razorpay) {
      return res
        .status(503)
        .json({ message: "Online payment is not configured (set Razorpay keys in .env)." });
    }

    const user = await User.findById(req.user._id).populate("cart.foodItem");

    if (!user.cart.length)
      return res.status(400).json({ message: "Cart is empty" });

    const totalAmount = user.cart.reduce(
      (sum, c) => sum + c.foodItem.price * c.quantity,
      0
    );

    // Razorpay expects amount in paise (1 INR = 100 paise)
    const options = {
      amount: Math.round(totalAmount * 100),
      currency: "INR",
      receipt: `receipt_${req.user._id}_${Date.now()}`,
      notes: {
        userId: req.user._id.toString(),
        userName: req.user.name,
      },
    };

    const razorpayOrder = await razorpay.orders.create(options);

    res.json({
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/payment/verify
// Verifies Razorpay signature, then saves order to DB
const verifyPayment = async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  try {
    if (!process.env.RAZORPAY_KEY_SECRET) {
      return res.status(503).json({ message: "Online payment is not configured." });
    }

    // 1. Verify HMAC SHA256 signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature)
      return res.status(400).json({ message: "Payment verification failed" });

    // 2. Signature valid — place order in DB
    const user = await User.findById(req.user._id).populate("cart.foodItem");

    const items = user.cart.map((c) => ({
      foodItem: c.foodItem._id,
      name:     c.foodItem.name,
      price:    c.foodItem.price,
      quantity: c.quantity,
    }));

    const totalAmount = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const order = await Order.create({
      user: req.user._id,
      items,
      totalAmount,
      paymentMethod:     "Razorpay",
      paymentStatus:     "Paid",
      razorpayOrderId:   razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
    });

    // 3. Clear cart
    user.cart = [];
    await user.save();

    res.status(201).json({ message: "Payment successful", order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createPaymentOrder, verifyPayment };

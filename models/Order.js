const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [
      {
        foodItem: { type: mongoose.Schema.Types.ObjectId, ref: "FoodItem" },
        name:     { type: String },
        price:    { type: Number },
        quantity: { type: Number },
      },
    ],
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ["Pending", "Preparing", "Ready", "Completed"],
      default: "Pending",
    },
    paymentMethod:     { type: String, default: "Cash" },
    paymentStatus:     { type: String, enum: ["Pending", "Paid", "Failed"], default: "Pending" },
    razorpayOrderId:   { type: String },
    razorpayPaymentId: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);

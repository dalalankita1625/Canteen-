const mongoose = require("mongoose");

const foodItemSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true },
    description: { type: String },
    price:       { type: Number, required: true },
    category:    {
      type: String,
      enum: ["snacks", "meals", "beverages", "desserts"],
      required: true,
    },
    image:     { type: String },        // URL to image
    available: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("FoodItem", foodItemSchema);

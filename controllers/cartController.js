const User = require("../models/User");

// GET /api/cart
const getCart = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("cart.foodItem");
    res.json(user.cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/cart — Add item or increase quantity
const addToCart = async (req, res) => {
  try {
    const { foodItemId, quantity = 1 } = req.body;
    const user = await User.findById(req.user._id);

    const existing = user.cart.find((c) => c.foodItem.toString() === foodItemId);
    if (existing) {
      existing.quantity += quantity;
    } else {
      user.cart.push({ foodItem: foodItemId, quantity });
    }

    await user.save();
    res.json(user.cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/cart/:itemId — Update quantity
const updateCartItem = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const item = user.cart.find((c) => c.foodItem.toString() === req.params.itemId);
    if (!item) return res.status(404).json({ message: "Item not in cart" });

    item.quantity = req.body.quantity;
    if (item.quantity <= 0) {
      user.cart = user.cart.filter((c) => c.foodItem.toString() !== req.params.itemId);
    }

    await user.save();
    res.json(user.cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/cart/:itemId — Remove single item
const removeFromCart = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.cart = user.cart.filter((c) => c.foodItem.toString() !== req.params.itemId);
    await user.save();
    res.json(user.cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/cart/clear — Clear entire cart
const clearCart = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { cart: [] });
    res.json({ message: "Cart cleared" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };

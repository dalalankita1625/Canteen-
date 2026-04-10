const Order = require("../models/Order");
const User = require("../models/User");

// POST /api/orders — Place order from cart (Cash payment)
const placeOrder = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("cart.foodItem");
    if (!user.cart.length) return res.status(400).json({ message: "Cart is empty" });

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
      paymentMethod: req.body.paymentMethod || "Cash",
      paymentStatus: "Pending",
    });

    // Clear cart after placing order
    user.cart = [];
    await user.save();

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/orders/my — User's own order history
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/orders — Admin: view all orders
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/orders/:id/status — Admin: update order status
const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

module.exports = { placeOrder, getMyOrders, getAllOrders, updateOrderStatus };

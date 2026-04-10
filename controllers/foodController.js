const FoodItem = require("../models/FoodItem");

// GET /api/food — Public
const getAllFood = async (req, res) => {
  try {
    const items = await FoodItem.find({ available: true });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/food — Admin only
const addFood = async (req, res) => {
  try {
    const item = await FoodItem.create(req.body);
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// PUT /api/food/:id — Admin only
const updateFood = async (req, res) => {
  try {
    const item = await FoodItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return res.status(404).json({ message: "Item not found" });
    res.json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE /api/food/:id — Admin only
const deleteFood = async (req, res) => {
  try {
    await FoodItem.findByIdAndDelete(req.params.id);
    res.json({ message: "Food item removed" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAllFood, addFood, updateFood, deleteFood };

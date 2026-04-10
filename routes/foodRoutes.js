const express = require("express");
const router = express.Router();
const { getAllFood, addFood, updateFood, deleteFood } = require("../controllers/foodController");
const { protect } = require("../middleware/authMiddleware");
const { admin }   = require("../middleware/adminMiddleware");

router.get("/",      getAllFood);
router.post("/",     protect, admin, addFood);
router.put("/:id",   protect, admin, updateFood);
router.delete("/:id", protect, admin, deleteFood);

module.exports = router;

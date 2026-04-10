require("dotenv").config();
const mongoose = require("mongoose");
const FoodItem = require("../models/FoodItem");

const samples = [
  {
    name: "Butter Chicken",
    description: "Tender chicken in a rich, creamy tomato-based curry",
    price: 150,
    category: "meals",
    image:
      "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60",
    available: true,
  },
  {
    name: "Masala Dosa",
    description: "Crispy crepe filled with spiced potato filling",
    price: 80,
    category: "meals",
    image:
      "https://images.unsplash.com/photo-1589302168068-964664d93dc0?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60",
    available: true,
  },
  {
    name: "Chole Bhature",
    description: "Spiced chickpeas served with deep-fried bread",
    price: 100,
    category: "meals",
    image:
      "https://images.unsplash.com/photo-1585937421612-70a008356fbe?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60",
    available: true,
  },
  {
    name: "Masala Chai",
    description: "Spiced milk tea",
    price: 20,
    category: "beverages",
    image:
      "https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=500&q=60",
    available: true,
  },
];

async function run() {
  if (!process.env.MONGO_URI) {
    console.error("Set MONGO_URI in .env");
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGO_URI);
  const count = await FoodItem.countDocuments();
  if (count > 0) {
    console.log(`Skipping seed: ${count} food item(s) already exist.`);
    await mongoose.disconnect();
    return;
  }
  await FoodItem.insertMany(samples);
  console.log(`Seeded ${samples.length} food items.`);
  await mongoose.disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});

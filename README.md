# 🍽️ Xi-Bit Canteen — Backend API

Smart Canteen Management System backend built with **Node.js**, **Express**, and **MongoDB**.

---

## 🚀 Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
```bash
cp .env.example .env
```
Fill in your values in `.env`:
- `MONGO_URI` — Your MongoDB Atlas connection string
- `JWT_SECRET` — Any long random string
- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` — From Razorpay dashboard

### 3. Run the server
```bash
npm run dev      # Development (with nodemon)
npm start        # Production
```

Server runs on `http://localhost:5000`

---

## 📁 Project Structure

```
canteen-backend/
├── config/
│   ├── db.js               # MongoDB connection
│   └── razorpay.js         # Razorpay instance
├── controllers/
│   ├── authController.js   # Signup, Login, Me
│   ├── foodController.js   # CRUD for food items
│   ├── cartController.js   # Cart management
│   ├── orderController.js  # Place & manage orders
│   └── paymentController.js# Razorpay integration
├── middleware/
│   ├── authMiddleware.js   # JWT verification
│   └── adminMiddleware.js  # Admin role check
├── models/
│   ├── User.js             # User + cart schema
│   ├── FoodItem.js         # Food item schema
│   └── Order.js            # Order schema
├── routes/
│   ├── authRoutes.js
│   ├── foodRoutes.js
│   ├── cartRoutes.js
│   ├── orderRoutes.js
│   └── paymentRoutes.js
├── frontend-api-helper.js  # Drop into your frontend
├── .env.example
├── server.js
└── package.json
```

---

## 📌 API Reference

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/signup` | Public | Register user |
| POST | `/api/auth/login` | Public | Login & get JWT |
| GET | `/api/auth/me` | User | Get current user |

### Food Menu
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/food` | Public | Get all food items |
| POST | `/api/food` | Admin | Add food item |
| PUT | `/api/food/:id` | Admin | Update food item |
| DELETE | `/api/food/:id` | Admin | Delete food item |

### Cart
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/cart` | User | View cart |
| POST | `/api/cart` | User | Add item to cart |
| PUT | `/api/cart/:itemId` | User | Update quantity |
| DELETE | `/api/cart/:itemId` | User | Remove item |
| DELETE | `/api/cart/clear` | User | Clear entire cart |

### Orders
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/orders` | User | Place order (Cash) |
| GET | `/api/orders/my` | User | My order history |
| GET | `/api/orders` | Admin | All orders |
| PUT | `/api/orders/:id/status` | Admin | Update status |

### Payment (Razorpay)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/payment/create-order` | User | Create Razorpay order |
| POST | `/api/payment/verify` | User | Verify & save order |

---

## 💳 Razorpay Test Cards

| Type | Number | CVV | Expiry |
|------|--------|-----|--------|
| Visa | `4111 1111 1111 1111` | Any | Any future |
| Rupay | `6069 8300 0000 0000` | Any | Any future |
| UPI | `success@razorpay` | — | — |

---

## 🌐 Frontend Integration

1. Copy `frontend-api-helper.js` into your frontend project
2. Add Razorpay SDK to your HTML:
   ```html
   <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
   ```
3. Update `API_BASE` in `frontend-api-helper.js` to your deployed URL

---

## ☁️ Deployment

- **Backend**: [Render](https://render.com) or [Railway](https://railway.app)
- **Database**: [MongoDB Atlas](https://cloud.mongodb.com) (free 512MB tier)
- Set all `.env` variables in your hosting dashboard
- Update your frontend `API_BASE` URL after deployment

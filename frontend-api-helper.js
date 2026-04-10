// =============================================
// Xi-Bit Canteen — Frontend API Helper
// Place this file in your frontend project
// =============================================

const API_BASE = "http://localhost:5000/api"; // Change to your deployed URL in production

// ── Helpers ──────────────────────────────────
const getToken = () => localStorage.getItem("token");
const getUser  = () => JSON.parse(localStorage.getItem("user") || "{}");

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

// ── Auth ─────────────────────────────────────

const signup = async (name, email, password) => {
  const res = await fetch(`${API_BASE}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  const data = await res.json();
  if (res.ok) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data));
  }
  return data;
};

const login = async (email, password) => {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (res.ok) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data));
  }
  return data;
};

const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "/index.html";
};

// ── Food Menu ─────────────────────────────────

const loadMenu = async () => {
  const res = await fetch(`${API_BASE}/food`);
  return await res.json(); // Array of food items
};

// ── Cart ──────────────────────────────────────

const getCart = async () => {
  const res = await fetch(`${API_BASE}/cart`, { headers: authHeaders() });
  return await res.json();
};

const addToCart = async (foodItemId, quantity = 1) => {
  const res = await fetch(`${API_BASE}/cart`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ foodItemId, quantity }),
  });
  return await res.json();
};

const updateCartItem = async (itemId, quantity) => {
  const res = await fetch(`${API_BASE}/cart/${itemId}`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify({ quantity }),
  });
  return await res.json();
};

const removeFromCart = async (itemId) => {
  const res = await fetch(`${API_BASE}/cart/${itemId}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  return await res.json();
};

const clearCart = async () => {
  const res = await fetch(`${API_BASE}/cart/clear`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  return await res.json();
};

// ── Orders ────────────────────────────────────

const placeOrderCash = async () => {
  const res = await fetch(`${API_BASE}/orders`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ paymentMethod: "Cash" }),
  });
  return await res.json();
};

const getMyOrders = async () => {
  const res = await fetch(`${API_BASE}/orders/my`, { headers: authHeaders() });
  return await res.json();
};

// ── Razorpay Payment ──────────────────────────

const initiatePayment = async () => {
  // Step 1: Create Razorpay order on backend
  const res = await fetch(`${API_BASE}/payment/create-order`, {
    method: "POST",
    headers: authHeaders(),
  });
  const data = await res.json();

  if (!res.ok) {
    alert("Error: " + data.message);
    return;
  }

  const user = getUser();

  // Step 2: Open Razorpay popup
  const options = {
    key: data.keyId,
    amount: data.amount,
    currency: data.currency,
    name: "Xi-Bit Canteen",
    description: "Food Order Payment",
    image: "/logo.png",
    order_id: data.razorpayOrderId,

    // Step 3: On payment success — verify on backend
    handler: async function (response) {
      const verifyRes = await fetch(`${API_BASE}/payment/verify`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          razorpay_order_id:   response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature:  response.razorpay_signature,
        }),
      });

      const result = await verifyRes.json();

      if (verifyRes.ok) {
        alert("✅ Payment successful! Your order has been placed.");
        window.location.href = "/orders.html";
      } else {
        alert("❌ Verification failed: " + result.message);
      }
    },

    prefill: {
      name:  user?.name  || "",
      email: user?.email || "",
    },

    theme: { color: "#f97316" },
  };

  const rzp = new window.Razorpay(options);
  rzp.on("payment.failed", (response) => {
    alert("Payment failed: " + response.error.description);
  });
  rzp.open();
};

// ── Admin ─────────────────────────────────────

const getAllOrders = async () => {
  const res = await fetch(`${API_BASE}/orders`, { headers: authHeaders() });
  return await res.json();
};

const updateOrderStatus = async (orderId, status) => {
  const res = await fetch(`${API_BASE}/orders/${orderId}/status`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify({ status }),
  });
  return await res.json();
};

const addFoodItem = async (foodData) => {
  const res = await fetch(`${API_BASE}/food`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(foodData),
  });
  return await res.json();
};

const deleteFoodItem = async (id) => {
  const res = await fetch(`${API_BASE}/food/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  return await res.json();
};

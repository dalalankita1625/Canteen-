/** @type {string} */
export const API_BASE =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "/api";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  const h = { "Content-Type": "application/json" };
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
};

async function parseJson(res) {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return { message: text || "Invalid response" };
  }
}

export function mapApiRoleToUi(role) {
  if (role === "admin") return "canteen";
  return "student";
}

export function mapUiRoleToApi(role) {
  if (role === "canteen") return "admin";
  return "user";
}

export function normalizeUser(apiUser) {
  if (!apiUser) return null;
  return {
    id: apiUser._id,
    _id: apiUser._id,
    name: apiUser.name,
    email: apiUser.email,
    role: mapApiRoleToUi(apiUser.role),
  };
}

export function normalizeCartItems(apiCart) {
  if (!Array.isArray(apiCart)) return [];
  return apiCart
    .map((entry) => {
      const f = entry.foodItem;
      if (!f || typeof f === "string") return null;
      return {
        id: f._id,
        name: f.name,
        description: f.description || "",
        price: f.price,
        category: f.category || "",
        image:
          f.image ||
          "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=60",
        quantity: entry.quantity,
      };
    })
    .filter(Boolean);
}

export async function apiLogin(email, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await parseJson(res);
  if (!res.ok) throw new Error(data.message || "Login failed");
  if (data.token) localStorage.setItem("token", data.token);
  return normalizeUser(data);
}

export async function apiSignup(name, email, password, uiRole) {
  const role = mapUiRoleToApi(uiRole);
  const res = await fetch(`${API_BASE}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password, role }),
  });
  const data = await parseJson(res);
  if (!res.ok) throw new Error(data.message || "Signup failed");
  if (data.token) localStorage.setItem("token", data.token);
  return normalizeUser(data);
}

export async function apiGetMe() {
  const res = await fetch(`${API_BASE}/auth/me`, { headers: authHeaders() });
  const data = await parseJson(res);
  if (!res.ok) throw new Error(data.message || "Session expired");
  return normalizeUser(data);
}

export async function apiGetFood() {
  const res = await fetch(`${API_BASE}/food`);
  const data = await parseJson(res);
  if (!res.ok) throw new Error(data.message || "Failed to load menu");
  return Array.isArray(data) ? data : [];
}

export async function apiGetCart() {
  const res = await fetch(`${API_BASE}/cart`, { headers: authHeaders() });
  const data = await parseJson(res);
  if (!res.ok) throw new Error(data.message || "Failed to load cart");
  return normalizeCartItems(data);
}

export async function apiAddToCart(foodItemId, quantity = 1) {
  const res = await fetch(`${API_BASE}/cart`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ foodItemId, quantity }),
  });
  const data = await parseJson(res);
  if (!res.ok) throw new Error(data.message || "Could not add to cart");
  return normalizeCartItems(data);
}

export async function apiUpdateCartItem(foodItemId, quantity) {
  const res = await fetch(`${API_BASE}/cart/${foodItemId}`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify({ quantity }),
  });
  const data = await parseJson(res);
  if (!res.ok) throw new Error(data.message || "Could not update cart");
  return normalizeCartItems(data);
}

export async function apiRemoveFromCart(foodItemId) {
  const res = await fetch(`${API_BASE}/cart/${foodItemId}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  const data = await parseJson(res);
  if (!res.ok) throw new Error(data.message || "Could not remove item");
  return normalizeCartItems(data);
}

export async function apiClearCart() {
  const res = await fetch(`${API_BASE}/cart/clear`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  await parseJson(res);
  if (!res.ok) throw new Error("Could not clear cart");
}

export async function apiPlaceOrder(paymentMethod = "Cash") {
  const res = await fetch(`${API_BASE}/orders`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ paymentMethod }),
  });
  const data = await parseJson(res);
  if (!res.ok) throw new Error(data.message || "Order failed");
  return data;
}

export async function apiGetMyOrders() {
  const res = await fetch(`${API_BASE}/orders/my`, { headers: authHeaders() });
  const data = await parseJson(res);
  if (!res.ok) throw new Error(data.message || "Failed to load orders");
  return Array.isArray(data) ? data : [];
}

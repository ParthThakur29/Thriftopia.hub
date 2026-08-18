import axios from "axios";

// In dev, Vite proxies /api to the FastAPI backend (see vite.config.js).
// In prod, set VITE_API_BASE_URL to your deployed backend URL.
const baseURL = import.meta.env.VITE_API_BASE_URL || "/api";

const client = axios.create({ baseURL });

// Attach the admin token (if present) to every request.
client.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("goodbones_admin_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  
  // Attach API key for backend authentication
  const apiKey = import.meta.env.VITE_API_KEY;
  if (apiKey) config.headers["X-API-Key"] = apiKey;
  
  return config;
});

const apiBase = new URL(baseURL, window.location.origin);

export const resolveMediaUrl = (path) => {
  if (!path) return "";
  if (/^(https?:)?\/\//i.test(path) || path.startsWith("data:")) return path;
  return new URL(path, apiBase).href;
};

// ---------- Products ----------
export const getProducts = () => client.get("/products").then((r) => r.data);
export const createProduct = (product) => client.post("/products", product).then((r) => r.data);
export const updateProduct = (id, product) => client.put(`/products/${id}`, product).then((r) => r.data);
export const deleteProduct = (id) => client.delete(`/products/${id}`).then((r) => r.data);
export const toggleProductStock = (id) => client.patch(`/products/${id}/toggle-stock`).then((r) => r.data);
export const uploadProductImage = (file) => {
  const formData = new FormData();
  formData.append("image", file);
  return client
    .post("/products/upload-image", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((r) => r.data);
};

// ---------- Orders ----------
export const getOrders = () => client.get("/orders").then((r) => r.data);
export const saveOrder = (order) => client.post("/orders", order).then((r) => r.data);
export const updateOrderStatus = (id, status) =>
  client.patch(`/orders/${id}`, { status }).then((r) => r.data);
export const deleteOrder = (id) => client.delete(`/orders/${id}`).then((r) => r.data);

// ---------- Razorpay ----------
export const createRazorpayOrder = (payload) => client.post("/create-order", payload).then((r) => r.data);
export const verifyRazorpayPayment = (payload) => client.post("/verify-payment", payload).then((r) => r.data);

// ---------- Auth ----------
export const login = (username, password) =>
  client.post("/auth/login", { username, password }).then((r) => r.data);

export default client;

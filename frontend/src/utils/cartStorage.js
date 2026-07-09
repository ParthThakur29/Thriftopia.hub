import { CART_STORAGE_KEY } from "../constants.js";

export function loadStoredCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveStoredCart(cart) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    /* storage unavailable, cart still works in-memory */
  }
}

export function addStoredCartItem(id, size, color = "") {
  const cart = loadStoredCart();
  const key = `${id}::${size}::${color}`;
  const next = { ...cart, [key]: (cart[key] || 0) + 1 };
  saveStoredCart(next);
  return next;
}

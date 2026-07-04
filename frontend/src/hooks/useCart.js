import { useState, useEffect, useCallback } from "react";
import { CART_STORAGE_KEY, SHIPPING_FLAT } from "../constants.js";

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

// cart: { "id::size": qty }
export default function useCart(products) {
  const [cart, setCart] = useState(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      /* storage unavailable, cart still works in-memory */
    }
  }, [cart]);

  const keyFor = (id, size) => `${id}::${size}`;

  const addToCart = useCallback((id, size) => {
    setCart((prev) => {
      const key = keyFor(id, size);
      return { ...prev, [key]: (prev[key] || 0) + 1 };
    });
  }, []);

  const changeQty = useCallback((key, delta) => {
    setCart((prev) => {
      const next = { ...prev };
      next[key] = (next[key] || 0) + delta;
      if (next[key] <= 0) delete next[key];
      return next;
    });
  }, []);

  const removeFromCart = useCallback((key) => {
    setCart((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const clearCart = useCallback(() => setCart({}), []);

  const cartLines = Object.entries(cart)
    .map(([key, qty]) => {
      const [idStr, size] = key.split("::");
      const p = products.find((p) => String(p.id) === idStr);
      return p ? { key, p, size, qty } : null;
    })
    .filter(Boolean);

  const cartTotalQty = Object.values(cart).reduce((a, b) => a + b, 0);
  const cartSubtotal = cartLines.reduce((sum, line) => sum + line.p.price * line.qty, 0);
  const shipping = cartSubtotal > 0 ? SHIPPING_FLAT : 0;
  const cartTotal = cartSubtotal + shipping;

  return {
    cart,
    cartLines,
    cartTotalQty,
    cartSubtotal,
    shipping,
    cartTotal,
    addToCart,
    changeQty,
    removeFromCart,
    clearCart,
  };
}

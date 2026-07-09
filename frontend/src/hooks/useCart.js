import { useState, useEffect, useCallback } from "react";
import { SHIPPING_FLAT } from "../constants.js";
import { loadStoredCart, saveStoredCart } from "../utils/cartStorage.js";

// cart: { "id::size::color": qty }
export default function useCart(products) {
  const [cart, setCart] = useState(loadStoredCart);

  useEffect(() => {
    saveStoredCart(cart);
  }, [cart]);

  const keyFor = (id, size, color = "") => `${id}::${size}::${color}`;

  const addToCart = useCallback((id, size, color = "") => {
    setCart((prev) => {
      const key = keyFor(id, size, color);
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
      const [idStr, size, color = ""] = key.split("::");
      const p = products.find((p) => String(p.id) === idStr);
      const resolvedColor = color || p?.colors?.[0] || "";
      return p ? { key, p, size, color: resolvedColor, qty } : null;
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

import { CATEGORY_COLORS, ICONS } from "../../constants.js";
import { resolveMediaUrl } from "../../api/client.js";

export default function CartDrawer({
  isOpen,
  onClose,
  cartLines,
  cartSubtotal,
  shipping,
  cartTotal,
  onChangeQty,
  onRemove,
  onCheckout,
}) {
  const waMessage = () => {
    const msgLines = cartLines.map(
      ({ p, size, color, qty }) => `${qty} × ${p.name} (Size ${size}, Color ${color}) - ₹${p.price * qty}`
    );
    return encodeURIComponent(
      `Hi! I'd like to order:\n${msgLines.join("\n")}\n\nTotal: ₹${cartTotal} (incl. shipping)`
    );
  };

  return (
    <>
      <div className={`overlay${isOpen ? " open" : ""}`} onClick={onClose}></div>
      <aside className={`drawer${isOpen ? " open" : ""}`} aria-label="Shopping cart">
        <div className="drawer-head">
          <h3>Your cart</h3>
          <button className="drawer-close" onClick={onClose} aria-label="Close cart">×</button>
        </div>
        <div className="drawer-body">
          {cartLines.length === 0 ? (
            <div className="empty-cart">Your cart is empty.<br />Go find something good.</div>
          ) : (
            cartLines.map(({ key, p, size, color, qty }) => (
              <div className="cart-item" key={key}>
                <div className="ci-swatch" style={{ background: CATEGORY_COLORS[p.cat] }}>
                  {p.img ? (
                    <img src={resolveMediaUrl(p.img)} alt={p.name} />
                  ) : (
                    <span dangerouslySetInnerHTML={{ __html: ICONS[p.cat] }} />
                  )}
                </div>
                <div>
                  <div className="ci-name">{p.name}</div>
                  <div className="ci-meta">SIZE {size} · COLOR {color} · ₹{p.price} each</div>
                  <div className="ci-qty">
                    <button onClick={() => onChangeQty(key, -1)} aria-label="Decrease quantity">−</button>
                    <span className="mono">{qty}</span>
                    <button onClick={() => onChangeQty(key, 1)} aria-label="Increase quantity">+</button>
                  </div>
                </div>
                <div>
                  <div className="ci-price">₹{p.price * qty}</div>
                  <button className="ci-remove" onClick={() => onRemove(key)}>Remove</button>
                </div>
              </div>
            ))
          )}
        </div>
        {cartLines.length > 0 && (
          <div className="drawer-foot">
            <div className="sub-row"><span>Subtotal</span><span className="mono">₹{cartSubtotal}</span></div>
            <div className="sub-row"><span>Shipping</span><span className="mono">₹{shipping}</span></div>
            <div className="total-row"><span>Total</span><span>₹{cartTotal}</span></div>
            <button className="checkout-btn" onClick={onCheckout}>Checkout & Pay</button>
            <a className="wa-alt" href={`https://wa.me/+917487872270?text=${waMessage()}`} target="_blank" rel="noopener noreferrer">
              or order this cart via WhatsApp instead
            </a>
          </div>
        )}
      </aside>
    </>
  );
}

const STATUS_OPTIONS = ["Paid", "Packed", "Shipped", "Delivered", "Cancelled"];

export default function OrderModal({ isOpen, onClose, order, onStatusChange }) {
  if (!order) {
    return <div className="modal-overlay"><div className="modal modal-wide"></div></div>;
  }

  const items = order.items || [];

  return (
    <div className={`modal-overlay${isOpen ? " open" : ""}`}>
      <div className="modal modal-wide">
        <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        <h3>Order #{String(order.id).slice(-8)}</h3>
        <div className="order-detail-head">
          <div className="order-detail-block">
            <h4>Customer</h4>
            <p>
              <b>{order.customer?.name || "Unknown"}</b><br />
              {order.customer?.phone || "—"}<br />
              {order.customer?.address || "—"}
            </p>
          </div>
          <div className="order-detail-block">
            <h4>Order status</h4>
            <select
              className="status-select"
              value={order.status}
              onChange={(e) => onStatusChange(order.id, e.target.value)}
            >
              {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div className="order-items-list">
          {items.length > 0 ? (
            items.map((i, idx) => (
              <div className="order-item-row" key={idx}>
                <span>{i.qty} × {i.name} (Size {i.size}{i.color ? `, Color ${i.color}` : ""})</span>
                <span className="cell-mono">₹{i.price * i.qty}</span>
              </div>
            ))
          ) : (
            <p className="hint">No item details recorded for this order.</p>
          )}
        </div>
        <div className="order-totals">
          <div className="sub-row"><span>Subtotal</span><span className="mono">₹{order.subtotal || 0}</span></div>
          <div className="sub-row"><span>Shipping</span><span className="mono">₹{order.shipping || 0}</span></div>
          <div className="total-row"><span>Total</span><span>₹{order.total || 0}</span></div>
        </div>
      </div>
    </div>
  );
}

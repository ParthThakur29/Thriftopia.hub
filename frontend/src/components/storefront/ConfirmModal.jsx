export default function ConfirmModal({ isOpen, onClose, orderId }) {
  return (
    <div className={`modal-overlay${isOpen ? " open" : ""}`}>
      <div className="modal">
        <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        <div className="confirm-tag">
          <svg className="punch" viewBox="0 0 20 20">
            <circle cx="10" cy="10" r="8" fill="none" stroke="#201D1A" strokeWidth="2" strokeDasharray="3 3" />
          </svg>
          <h3>You're in the rack.</h3>
          <div className="confirm-id mono">ORDER #{orderId}</div>
          <p>
            Payment received. We'll confirm your order and shipping details over WhatsApp shortly.
            Thanks for keeping clothes in circulation.
          </p>
        </div>
      </div>
    </div>
  );
}

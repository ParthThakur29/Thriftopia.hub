export default function DeleteModal({ isOpen, onClose, onConfirm, productName }) {
  return (
    <div className={`modal-overlay${isOpen ? " open" : ""}`}>
      <div className="modal">
        <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        <h3>Remove this item?</h3>
        <p className="hint">
          {productName ? `Remove "${productName}" from the storefront? This can't be undone.` : "Remove this item?"}
        </p>
        <div className="modal-actions">
          <button className="btn btn-ghost-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm}>Remove item</button>
        </div>
      </div>
    </div>
  );
}

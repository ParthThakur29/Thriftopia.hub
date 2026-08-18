export default function DeleteModal({
  isOpen,
  onClose,
  onConfirm,
  productName,
  title = "Remove this item?",
  message,
  confirmText = "Remove item",
}) {
  const hint = message || (productName ? `Remove "${productName}"? This can't be undone.` : "Remove this item?");

  return (
    <div className={`modal-overlay${isOpen ? " open" : ""}`}>
      <div className="modal">
        <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        <h3>{title}</h3>
        <p className="hint">{hint}</p>
        <div className="modal-actions">
          <button className="btn btn-ghost-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm}>{confirmText}</button>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";

export default function CheckoutModal({ isOpen, onClose, onSubmit }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ name, phone, address });
  };

  return (
    <div className={`modal-overlay${isOpen ? " open" : ""}`}>
      <div className="modal">
        <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        <h3>Delivery details</h3>
        <p className="hint">We just need this to ship your order and hand off to payment.</p>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="cName">Full name</label>
            <input id="cName" required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="cPhone">Phone number</label>
            <input id="cPhone" type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="cAddr">Delivery address</label>
            <textarea id="cAddr" required value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>
          <button className="modal-submit" type="submit">Continue to payment</button>
        </form>
      </div>
    </div>
  );
}

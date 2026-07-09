import { useState, useEffect } from "react";
import { uploadProductImage } from "../../api/client.js";

const emptyForm = { name: "", cat: "Denim", price: "", sizes: "", colors: "", img: "", outOfStock: false };

export default function ProductModal({ isOpen, onClose, onSave, editingProduct, categories = [] }) {
  const [form, setForm] = useState(emptyForm);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState("");

  useEffect(() => {
    if (editingProduct) {
      setForm({
        name: editingProduct.name,
        cat: editingProduct.cat,
        price: editingProduct.price,
        sizes: editingProduct.sizes.join(", "),
        colors: editingProduct.colors?.join(", ") || "",
        img: editingProduct.img || "",
        outOfStock: !!editingProduct.outOfStock,
      });
    } else {
      setForm(emptyForm);
    }
    setUploadMsg("");
    setIsUploading(false);
  }, [editingProduct, isOpen]);

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const handleFilePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadMsg("");
    setIsUploading(true);
    try {
      const { imageUrl } = await uploadProductImage(file);
      update("img", imageUrl);
      setUploadMsg("Image uploaded successfully.");
    } catch (err) {
      setUploadMsg(err?.response?.data?.detail || "Failed to upload image.");
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const price = Number(form.price);
    const sizes = form.sizes.split(",").map((s) => s.trim()).filter(Boolean);
    const colors = form.colors.split(",").map((c) => c.trim()).filter(Boolean);
    if (!name || !form.cat || !price || sizes.length === 0 || colors.length === 0) return;

    onSave({
      id: editingProduct ? editingProduct.id : undefined,
      name,
      cat: form.cat,
      price,
      sizes,
      colors,
      img: form.img.trim() || null,
      outOfStock: form.outOfStock,
    });
  };

  return (
    <div className={`modal-overlay${isOpen ? " open" : ""}`}>
      <div className="modal modal-wide">
        <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        <h3>{editingProduct ? "Edit item" : "Add item"}</h3>
        <p className="hint">Fill in the details below. This item will appear on the storefront right away.</p>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="pName">Item name</label>
            <input id="pName" placeholder="e.g. Faded Straight-Leg Denim" required value={form.name} onChange={(e) => update("name", e.target.value)} />
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="pCat">Category</label>
              <input
                id="pCat"
                list="pCatList"
                placeholder="e.g. Tops"
                required
                value={form.cat}
                onChange={(e) => update("cat", e.target.value)}
              />
              <datalist id="pCatList">
                {categories.map((c) => <option key={c} value={c} />)}
              </datalist>
            </div>
            <div className="field">
              <label htmlFor="pPrice">Price (₹)</label>
              <input id="pPrice" type="number" min="0" step="1" placeholder="849" required value={form.price} onChange={(e) => update("price", e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="pSizes">Available sizes</label>
            <input id="pSizes" placeholder="e.g. S, M, L or 30, 32, 34" required value={form.sizes} onChange={(e) => update("sizes", e.target.value)} />
            <span className="field-hint">Comma-separated. Use "Free" for one-size items.</span>
          </div>

          <div className="field">
            <label htmlFor="pColors">Available colors</label>
            <input id="pColors" placeholder="e.g. Red, Blue, Green" required value={form.colors} onChange={(e) => update("colors", e.target.value)} />
            <span className="field-hint">Comma-separated colors that will appear on the product page and in admin.</span>
          </div>
          
          <div className="field">
            <label htmlFor="pImgFile">Upload photo </label>
            <input
              id="pImgFile"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFilePick}
              disabled={isUploading}
            />
            <span className="field-hint">Choose an image from your computer to upload it.</span>
            {uploadMsg && <span className="field-hint">{uploadMsg}</span>}
          </div>
          <div className="field checkbox-field">
            <label className="checkbox-label">
              <input type="checkbox" checked={form.outOfStock} onChange={(e) => update("outOfStock", e.target.checked)} />
              Mark as out of stock
            </label>
          </div>
          <button className="modal-submit" type="submit">Save item</button>
        </form>
      </div>
    </div>
  );
}

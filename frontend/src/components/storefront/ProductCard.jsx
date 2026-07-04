import { useState } from "react";
import { CATEGORY_COLORS, ICONS } from "../../constants.js";

export default function ProductCard({ product, onAddToCart }) {
  const [size, setSize] = useState(product.sizes[0]);
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    if (product.outOfStock) return;
    onAddToCart(product.id, size);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 900);
  };

  return (
    <div className={`card${product.outOfStock ? " is-oos" : ""}`}>
      <div className="tag-hole"></div>
      {product.outOfStock && <div className="oos-badge">Out of stock</div>}
      <div className="card-media" style={{ "--swatch": CATEGORY_COLORS[product.cat] }}>
        {product.img ? (
          <img src={product.img} alt={product.name} />
        ) : (
          <>
            <span dangerouslySetInnerHTML={{ __html: ICONS[product.cat] }} />
            <div className="photo-pending">
              <svg className="cam" viewBox="0 0 24 24" fill="none" stroke="#F1ECDD" strokeWidth="2">
                <rect x="3" y="7" width="18" height="13" rx="2" />
                <path d="M8 7l1.5-3h5L16 7" />
                <circle cx="12" cy="13.5" r="3.5" />
              </svg>
              photo coming soon
            </div>
          </>
        )}
      </div>
      <div className="card-body">
        <span className="card-cat">{product.cat}</span>
        <div className="card-name">{product.name}</div>
        <div className="card-foot">
          <span className="card-price">₹{product.price}</span>
        </div>
        <select
          className="size-select"
          aria-label={`Select size for ${product.name}`}
          value={size}
          onChange={(e) => setSize(e.target.value)}
          disabled={product.outOfStock}
        >
          {product.sizes.map((s) => (
            <option key={s} value={s}>Size {s}</option>
          ))}
        </select>
        <button
          className={`add-btn${justAdded ? " added" : ""}`}
          onClick={handleAdd}
          disabled={product.outOfStock}
        >
          {product.outOfStock ? "Sold out" : justAdded ? "Added ✓" : "Add to cart"}
        </button>
      </div>
    </div>
  );
}

import { CATEGORY_COLORS, ICONS } from "../../constants.js";
import { resolveMediaUrl } from "../../api/client.js";

export default function ProductCard({ product, onViewProduct }) {
  const handleOpenProduct = () => {
    if (onViewProduct) {
      onViewProduct(product.id);
    }
  };

  const handleCardKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleOpenProduct();
    }
  };

  return (
    <div
      className={`card${product.outOfStock ? " is-oos" : ""}`}
      role="button"
      tabIndex={0}
      onClick={handleOpenProduct}
      onKeyDown={handleCardKeyDown}
      aria-label={`View details for ${product.name}`}
    >
      <div className="tag-hole"></div>
      {product.outOfStock && <div className="oos-badge">Out of stock</div>}
      <div className="card-media" style={{ "--swatch": CATEGORY_COLORS[product.cat] }}>
        {product.img ? (
          <img src={resolveMediaUrl(product.img)} alt={product.name} />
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
      </div>
    </div>
  );
}

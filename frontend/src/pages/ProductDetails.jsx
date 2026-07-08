import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getProducts } from "../api/client.js";
import Toast from "../components/Toast.jsx";
import { CATEGORY_COLORS, ICONS } from "../constants.js";
import useToast from "../hooks/useToast.js";
import { addStoredCartItem } from "../utils/cartStorage.js";

function buildNote(product) {
  const priceBand = product.price >= 2000 ? "premium" : product.price >= 1000 ? "mid-range" : "accessible";
  return `A ${priceBand} ${product.cat.toLowerCase()} piece with a clean thrift-edit finish, selected to feel elevated without losing the one-off character of the rack.`;
}

export default function ProductDetails() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { message, show, showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [selectedSize, setSelectedSize] = useState("");

  useEffect(() => {
    setLoading(true);
    setLoadError(null);

    getProducts()
      .then((data) => {
        setProducts(data);
        const match = data.find((item) => String(item.id) === String(productId));
        setSelectedSize(match?.sizes?.[0] || "");
      })
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
  }, [productId]);

  const product = useMemo(
    () => products.find((item) => String(item.id) === String(productId)),
    [products, productId]
  );

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products.filter((item) => item.id !== product.id && item.cat === product.cat).slice(0, 4);
  }, [products, product]);

  const handleAddToCart = () => {
    if (!product || product.outOfStock || !selectedSize) return;
    addStoredCartItem(product.id, selectedSize);
    showToast(`${product.name} (${selectedSize}) added to cart`);
  };

  if (loading) {
    return <div className="product-page-state">Loading the look...</div>;
  }

  if (loadError) {
    return <div className="product-page-state">Couldn't load product details ({loadError}).</div>;
  }

  if (!product) {
    return (
      <div className="product-page-shell">
        <div className="product-page-state product-page-state-card">
          <div className="mono product-page-eyebrow">Shop / Not found</div>
          <h1>That item is no longer in the rack.</h1>
          <p>It may have been removed or the link is outdated.</p>
          <button className="pdp-secondary-btn" onClick={() => navigate("/shop")}>Back to shop</button>
        </div>
      </div>
    );
  }

  return (
    <div className="product-page-shell">
      <header className="product-page-topbar">
        <button className="product-page-back" onClick={() => navigate(-1)}>Back</button>
        <Link className="product-page-brand" to="/shop">THRIFTOPIA</Link>
        <button className="product-page-back" onClick={() => navigate("/shop")}>Shop</button>
      </header>

      <main className="product-detail-layout">
        <section className="product-gallery">
          <div className="product-gallery-card" style={{ "--swatch": CATEGORY_COLORS[product.cat] }}>
            {product.img ? (
              <img className="product-main-image" src={product.img} alt={product.name} />
            ) : (
              <div className="product-placeholder">
                <span dangerouslySetInnerHTML={{ __html: ICONS[product.cat] }} />
                <span className="product-placeholder-text">Photo coming soon</span>
              </div>
            )}
          </div>

          <div className="product-gallery-grid">
            <div className="gallery-chip">
              <span className="mono">ID</span>
              <strong>{product.id}</strong>
            </div>
            <div className="gallery-chip">
              <span className="mono">Category</span>
              <strong>{product.cat}</strong>
            </div>
            <div className="gallery-chip">
              <span className="mono">Stock</span>
              <strong>{product.outOfStock ? "Sold out" : "Available"}</strong>
            </div>
          </div>
        </section>

        <section className="product-summary">
          <div className="mono product-page-eyebrow">Shop / Product details</div>
          <div className="product-title-row">
            <h1>{product.name}</h1>
            <span className={`stock-pill ${product.outOfStock ? "is-oos" : ""}`}>
              {product.outOfStock ? "Sold out" : "In stock"}
            </span>
          </div>

          <p className="product-lead">
            {buildNote(product)}
          </p>

          <div className="price-row">
            <div className="price-value">₹{product.price}</div>
            <div className="price-caption">Curated thrift price</div>
          </div>

          <div className="size-section">
            <div className="section-label">Choose size</div>
            <div className="size-pill-row" role="list">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  className={`size-pill${selectedSize === size ? " active" : ""}`}
                  onClick={() => setSelectedSize(size)}
                  disabled={product.outOfStock}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="cta-row">
            <button
              className="pdp-primary-btn"
              type="button"
              onClick={handleAddToCart}
              disabled={product.outOfStock || !selectedSize}
            >
              {product.outOfStock ? "Sold out" : "Add to cart"}
            </button>
            <button className="pdp-secondary-btn" type="button" onClick={() => navigate("/shop")}>Continue shopping</button>
          </div>

          <div className="detail-grid">
            <div className="detail-item">
              <span>Product name</span>
              <strong>{product.name}</strong>
            </div>
            <div className="detail-item">
              <span>Category</span>
              <strong>{product.cat}</strong>
            </div>
            <div className="detail-item">
              <span>Sizes</span>
              <strong>{product.sizes.join(", ")}</strong>
            </div>
            <div className="detail-item">
              <span>Status</span>
              <strong>{product.outOfStock ? "Out of stock" : "Available to order"}</strong>
            </div>
            <div className="detail-item">
              <span>Price</span>
              <strong>₹{product.price}</strong>
            </div>
            <div className="detail-item">
              <span>Listing ID</span>
              <strong>{product.id}</strong>
            </div>
          </div>
        </section>
      </main>

      {relatedProducts.length > 0 && (
        <section className="related-section wrap">
          <div className="section-head related-head">
            <h2>More in {product.cat}</h2>
            <span className="section-num">// related picks</span>
          </div>
          <div className="related-grid">
            {relatedProducts.map((item) => (
              <button
                key={item.id}
                className="related-card"
                type="button"
                onClick={() => navigate(`/shop/${item.id}`)}
              >
                <div className="related-card-media" style={{ "--swatch": CATEGORY_COLORS[item.cat] }}>
                  {item.img ? <img src={item.img} alt={item.name} /> : <span dangerouslySetInnerHTML={{ __html: ICONS[item.cat] }} />}
                </div>
                <div className="related-card-body">
                  <span className="card-cat">{item.cat}</span>
                  <strong>{item.name}</strong>
                  <span className="card-price">₹{item.price}</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      <Toast message={message} show={show} />
    </div>
  );
}
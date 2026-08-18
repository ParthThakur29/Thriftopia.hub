import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getProducts, resolveMediaUrl } from "../api/client.js";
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
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  useEffect(() => {
    setLoading(true);
    setLoadError(null);

    getProducts()
      .then((data) => {
        setProducts(data);
        const match = data.find((item) => String(item.id) === String(productId));
        setSelectedSize(match?.sizes?.[0] || "");
        setSelectedColor(match?.colors?.[0] || "");
        setSelectedImageIndex(0);
      })
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
  }, [productId]);

  const product = useMemo(
    () => products.find((item) => String(item.id) === String(productId)),
    [products, productId]
  );

  const galleryImages = useMemo(() => {
    if (!product) return [];
    const list = [];
    const explicitImages = Array.isArray(product.images) ? product.images : [];
    const primaryImage = product.img;

    if (primaryImage) list.push(primaryImage);
    for (const item of explicitImages) {
      if (item && !list.includes(item)) list.push(item);
    }
    if (list.length === 0 && primaryImage) list.push(primaryImage);
    return list.filter(Boolean);
  }, [product]);

  const activeImage = galleryImages[selectedImageIndex] || product?.img || "";

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products.filter((item) => item.id !== product.id && item.cat === product.cat).slice(0, 4);
  }, [products, product]);

  const handleAddToCart = () => {
    if (!product || product.outOfStock || !selectedSize || !selectedColor) return;
    addStoredCartItem(product.id, selectedSize, selectedColor);
    showToast(`${product.name} (${selectedSize}, ${selectedColor}) added to cart`);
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
            {activeImage ? (
              <img className="product-main-image" src={resolveMediaUrl(activeImage)} alt={product.name} />
            ) : (
              <div className="product-placeholder">
                <span dangerouslySetInnerHTML={{ __html: ICONS[product.cat] }} />
                <span className="product-placeholder-text">Photo coming soon</span>
              </div>
            )}
          </div>

          {galleryImages.length > 1 && (
            <div className="product-gallery-thumbs" aria-label="Product gallery">
              {galleryImages.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  className={`gallery-thumb${selectedImageIndex === index ? " active" : ""}`}
                  onClick={() => setSelectedImageIndex(index)}
                  aria-label={`View image ${index + 1}`}
                >
                  <img src={resolveMediaUrl(image)} alt={`${product.name} photo ${index + 1}`} />
                </button>
              ))}
            </div>
          )}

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

          <div className="color-section">
            <div className="section-label">Available colors</div>
            <div className="color-pill-row" role="listbox" aria-label="Available colors">
              {product.colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={`color-pill${selectedColor === color ? " active" : ""}`}
                  onClick={() => setSelectedColor(color)}
                  disabled={product.outOfStock}
                  role="option"
                  aria-selected={selectedColor === color}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

          <div className="cta-row">
            <button
              className="pdp-primary-btn"
              type="button"
              onClick={handleAddToCart}
              disabled={product.outOfStock || !selectedSize || !selectedColor}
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
              <span>Colors</span>
              <strong>{product.colors.join(", ")}</strong>
            </div>
            <div className="detail-item">
              <span>Selected color</span>
              <strong>{selectedColor || "Choose a color"}</strong>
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
                  {item.img ? <img src={resolveMediaUrl(item.img)} alt={item.name} /> : <span dangerouslySetInnerHTML={{ __html: ICONS[item.cat] }} />}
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
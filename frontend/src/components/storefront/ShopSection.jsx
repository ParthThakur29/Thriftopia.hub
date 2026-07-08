import ProductCard from "./ProductCard.jsx";

export default function ShopSection({
  products,
  categories,
  activeFilter,
  setActiveFilter,
  searchTerm,
  setSearchTerm,
  sortMode,
  setSortMode,
  onViewProduct,
}) {
  return (
    <main className="wrap">
      <section className="section" id="shop">
        <div className="section-head">
          <h2>The rack</h2>
          <span className="section-num">// {String(products.length).padStart(2, "0")} items</span>
        </div>

        <div className="filters">
          {categories.map((c) => (
            <button
              key={c}
              className={`filter-btn ${c === activeFilter ? "active" : ""}`}
              onClick={() => setActiveFilter(c)}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="toolbar">
          <input
            type="text"
            className="search-input"
            placeholder="Search pieces…"
            aria-label="Search products"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select
            className="sort-select"
            aria-label="Sort products"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value)}
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        <div className="grid">
          {products.length === 0 ? (
            <div className="no-results">No pieces match that search.<br />Try a different term or category.</div>
          ) : (
            products.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onViewProduct={onViewProduct}
              />
            ))
          )}
        </div>
      </section>
    </main>
  );
}

import { useMemo, useState } from "react";
import { CATEGORY_COLORS, ICONS } from "../../constants.js";
import { resolveMediaUrl } from "../../api/client.js";

export default function ProductsView({ products, onAdd, onEdit, onDelete, onToggleStock }) {
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [stockFilter, setStockFilter] = useState("all");

  const categories = useMemo(() => ["All", ...new Set(products.map((p) => p.cat))], [products]);

  const items = useMemo(() => {
    let list = [...products];
    if (catFilter !== "All") list = list.filter((p) => p.cat === catFilter);
    if (stockFilter === "in") list = list.filter((p) => !p.outOfStock);
    if (stockFilter === "out") list = list.filter((p) => p.outOfStock);
    if (search) {
      const term = search.trim().toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(term) || p.cat.toLowerCase().includes(term));
    }
    return list;
  }, [products, catFilter, stockFilter, search]);

  return (
    <section className="admin-view active">
      <div className="section-head">
        <h2>Products</h2>
        <button className="btn btn-primary" onClick={onAdd}>+ Add item</button>
      </div>

      <div className="toolbar">
        <input
          type="text" className="search-input" placeholder="Search products…"
          aria-label="Search products" value={search} onChange={(e) => setSearch(e.target.value)}
        />
        <select className="sort-select" aria-label="Filter by category" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
          {categories.map((c) => <option key={c} value={c}>{c === "All" ? "All categories" : c}</option>)}
        </select>
        <select className="sort-select" aria-label="Filter by stock" value={stockFilter} onChange={(e) => setStockFilter(e.target.value)}>
          <option value="all">All stock</option>
          <option value="in">In stock</option>
          <option value="out">Out of stock</option>
        </select>
      </div>

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr><th></th><th>Name</th><th>Category</th><th>Price</th><th>Sizes</th><th>Colors</th><th>Stock</th><th></th></tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id}>
                <td data-label="Image">
                  <div className="thumb" style={{ "--swatch": CATEGORY_COLORS[p.cat] || "#3B4A5A" }}>
                    {p.img ? <img src={resolveMediaUrl(p.img)} alt={p.name} /> : <span dangerouslySetInnerHTML={{ __html: ICONS[p.cat] || "" }} />}
                  </div>
                </td>
                <td data-label="Name" className="cell-strong">{p.name}</td>
                <td data-label="Category">{p.cat}</td>
                <td data-label="Price" className="cell-mono">₹{p.price}</td>
                <td data-label="Sizes" className="cell-muted">{p.sizes.join(", ")}</td>
                <td data-label="Colors" className="cell-muted">{(p.colors || []).join(", ")}</td>
                <td data-label="Stock"><span className={`badge ${p.outOfStock ? "badge-out" : "badge-in"}`}>{p.outOfStock ? "Out of stock" : "In stock"}</span></td>
                <td data-label="Actions">
                  <div className="row-actions">
                    <button className="icon-btn" onClick={() => onToggleStock(p.id)}>
                      {p.outOfStock ? "Mark in stock" : "Mark sold out"}
                    </button>
                    <button className="icon-btn" onClick={() => onEdit(p.id)}>Edit</button>
                    <button className="icon-btn danger" onClick={() => onDelete(p.id)}>Remove</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && <div className="empty-state">No products match that search.</div>}
      </div>
    </section>
  );
}

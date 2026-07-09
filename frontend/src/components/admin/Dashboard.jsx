function orderItemCount(o) {
  return (o.items || []).reduce((sum, i) => sum + i.qty, 0);
}

export default function Dashboard({ products, orders, onViewOrder }) {
  const oosCount = products.filter((p) => p.outOfStock).length;
  const revenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + (o.total || 0), 0);
  const recent = orders.slice(0, 6);
  const todayStr = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  return (
    <section className="admin-view active">
      <div className="section-head">
        <h2>Dashboard</h2>
        <span className="section-num mono">// {todayStr}</span>
      </div>

      <div className="stat-cards">
        <div className="stat-card">
          <span className="stat-card-label mono">Total products</span>
          <span className="stat-card-value">{products.length}</span>
        </div>
        <div className="stat-card">
          <span className="stat-card-label mono">Out of stock</span>
          <span className="stat-card-value">{oosCount}</span>
        </div>
        <div className="stat-card">
          <span className="stat-card-label mono">Total orders</span>
          <span className="stat-card-value">{orders.length}</span>
        </div>
        <div className="stat-card accent">
          <span className="stat-card-label mono">Revenue (paid)</span>
          <span className="stat-card-value">₹{revenue}</span>
        </div>
      </div>

      <div className="section-head" style={{ marginTop: 44 }}>
        <h2>Recent orders</h2>
        <span className="section-num mono">// {String(recent.length).padStart(2, "0")} shown</span>
      </div>
      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {recent.map((o) => (
              <tr key={o.id}>
                <td data-label="Order" className="cell-mono">#{String(o.id).slice(-8)}</td>
                <td data-label="Customer" className="cell-strong">{o.customer?.name || "Unknown"}</td>
                <td data-label="Items" className="cell-muted">{orderItemCount(o)} item{orderItemCount(o) === 1 ? "" : "s"}</td>
                <td data-label="Total" className="cell-mono">₹{o.total || 0}</td>
                <td data-label="Status"><span className={`badge badge-status ${o.status}`}>{o.status || "Paid"}</span></td>
                <td data-label="Actions">
                  <div className="row-actions">
                    <button className="icon-btn" onClick={() => onViewOrder(o.id)}>View</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {recent.length === 0 && (
          <div className="empty-state">No orders yet. They'll show up here the moment someone checks out.</div>
        )}
      </div>
    </section>
  );
}

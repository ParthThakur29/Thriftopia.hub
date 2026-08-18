import { useMemo, useState } from "react";

function orderItemCount(o) {
  return (o.items || []).reduce((sum, i) => sum + i.qty, 0);
}

export default function OrdersView({ orders, onViewOrder, onDeleteOrder }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const items = useMemo(() => {
    let list = [...orders];
    if (statusFilter !== "all") list = list.filter((o) => o.status === statusFilter);
    if (search) {
      const term = search.trim().toLowerCase();
      list = list.filter(
        (o) =>
          (o.customer?.name || "").toLowerCase().includes(term) ||
          (o.customer?.phone || "").toLowerCase().includes(term) ||
          String(o.id).toLowerCase().includes(term)
      );
    }
    return list;
  }, [orders, statusFilter, search]);

  return (
    <section className="admin-view active">
      <div className="section-head">
        <h2>Orders</h2>
        <span className="section-num mono">// {String(items.length).padStart(2, "0")} orders</span>
      </div>

      <div className="toolbar">
        <input
          type="text" className="search-input" placeholder="Search by name, phone, or order ID…"
          aria-label="Search orders" value={search} onChange={(e) => setSearch(e.target.value)}
        />
        <select className="sort-select" aria-label="Filter by status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="Paid">Paid</option>
          <option value="Packed">Packed</option>
          <option value="Shipped">Shipped</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr><th>Order</th><th>Date</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {items.map((o) => (
              <tr key={o.id}>
                <td data-label="Order" className="cell-mono">#{String(o.id).slice(-8)}</td>
                <td data-label="Date" className="cell-muted">{o.date ? new Date(o.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—"}</td>
                <td data-label="Customer" className="cell-strong">{o.customer?.name || "Unknown"}</td>
                <td data-label="Items" className="cell-muted">{orderItemCount(o)} item{orderItemCount(o) === 1 ? "" : "s"}</td>
                <td data-label="Total" className="cell-mono">₹{o.total || 0}</td>
                <td data-label="Status"><span className={`badge badge-status ${o.status}`}>{o.status || "Paid"}</span></td>
                <td data-label="Actions">
                  <div className="row-actions">
                    <button className="icon-btn" onClick={() => onViewOrder(o.id)}>View</button>
                    <button className="icon-btn danger" onClick={() => onDeleteOrder(o.id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && <div className="empty-state">No orders yet.</div>}
      </div>
    </section>
  );
}

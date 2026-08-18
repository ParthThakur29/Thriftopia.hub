import { useState, useEffect, useCallback, useMemo } from "react";
import LoginScreen from "../components/admin/LoginScreen.jsx";
import Dashboard from "../components/admin/Dashboard.jsx";
import ProductsView from "../components/admin/ProductsView.jsx";
import OrdersView from "../components/admin/OrdersView.jsx";
import ProductModal from "../components/admin/ProductModal.jsx";
import DeleteModal from "../components/admin/DeleteModal.jsx";
import OrderModal from "../components/admin/OrderModal.jsx";
import Toast from "../components/Toast.jsx";
import useAdminAuth from "../hooks/useAdminAuth.js";
import useToast from "../hooks/useToast.js";
import {
  getProducts, createProduct, updateProduct, deleteProduct, toggleProductStock,
  getOrders, updateOrderStatus, deleteOrder,
} from "../api/client.js";

export default function Admin() {
  const { isLoggedIn, login, logout, error } = useAdminAuth();
  const { message, show, showToast } = useToast();

  const [view, setView] = useState("dashboard");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  const [isProductModalOpen, setProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [isOrderDeleteModalOpen, setOrderDeleteModalOpen] = useState(false);
  const [deleteOrderTargetId, setDeleteOrderTargetId] = useState(null);
  const [isOrderModalOpen, setOrderModalOpen] = useState(false);
  const [viewingOrderId, setViewingOrderId] = useState(null);

  const categorySuggestions = useMemo(() => {
    const defaults = ["Denim", "Outerwear", "Tops", "Dresses", "Accessories"];
    const fromProducts = products.map((p) => (p.cat || "").trim()).filter(Boolean);
    return [...new Set([...defaults, ...fromProducts])];
  }, [products]);

  const refreshAll = useCallback(() => {
    getProducts().then(setProducts).catch(() => {});
    getOrders().then(setOrders).catch(() => {});
  }, []);

  useEffect(() => {
    if (isLoggedIn) refreshAll();
  }, [isLoggedIn, refreshAll]);

  if (!isLoggedIn) {
    return <LoginScreen onLogin={login} hasError={error} />;
  }

  const editingProduct = editingProductId ? products.find((p) => p.id === editingProductId) : null;
  const deleteTarget = deleteTargetId ? products.find((p) => p.id === deleteTargetId) : null;
  const deleteOrderTarget = deleteOrderTargetId ? orders.find((o) => String(o.id) === String(deleteOrderTargetId)) : null;
  const viewingOrder = viewingOrderId ? orders.find((o) => String(o.id) === String(viewingOrderId)) : null;

  const handleSaveProduct = async (payload) => {
    try {
      if (payload.id) {
        await updateProduct(payload.id, payload);
        showToast(`${payload.name} updated`);
      } else {
        await createProduct(payload);
        showToast(`${payload.name} added to the rack`);
      }
      setProductModalOpen(false);
      setEditingProductId(null);
      refreshAll();
    } catch {
      showToast("Couldn't save — check the backend connection.");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await deleteProduct(deleteTarget.id);
      showToast(`${deleteTarget.name} removed`);
    } catch {
      showToast("Couldn't remove item.");
    }
    setDeleteModalOpen(false);
    setDeleteTargetId(null);
    refreshAll();
  };

  const handleDeleteOrderConfirm = async () => {
    if (!deleteOrderTarget) return;
    try {
      await deleteOrder(deleteOrderTarget.id);
      showToast(`Order #${String(deleteOrderTarget.id).slice(-8)} deleted`);
    } catch {
      showToast("Couldn't delete order.");
    }
    setOrderDeleteModalOpen(false);
    setDeleteOrderTargetId(null);
    refreshAll();
  };

  const handleToggleStock = async (id) => {
    const p = products.find((p) => p.id === id);
    try {
      await toggleProductStock(id);
      showToast(p?.outOfStock ? `${p.name} marked in stock` : `${p?.name} marked as sold out`);
    } catch {
      showToast("Couldn't update stock status.");
    }
    refreshAll();
  };

  const handleOrderStatusChange = async (id, status) => {
    try {
      await updateOrderStatus(id, status);
      showToast(`Order #${String(id).slice(-8)} marked ${status}`);
    } catch {
      showToast("Couldn't update order status.");
    }
    refreshAll();
  };

  return (
    <div className="admin-body">
      <div className="admin-shell show">
        <header className="admin-header">
          <div className="admin-header-inner">
            <div className="brand">THRIFTOPIA<span className="admin-tag mono">ADMIN</span></div>
            <div className="admin-header-actions">
              <a href="/" target="_blank" rel="noopener noreferrer" className="btn btn-ghost-dark">View store ↗</a>
              <button className="btn btn-ghost-dark" onClick={logout}>Log out</button>
            </div>
          </div>
        </header>

        <div className="admin-layout">
          <nav className="admin-sidebar">
            <button className={`side-link ${view === "dashboard" ? "active" : ""}`} onClick={() => setView("dashboard")}>
              <span className="side-ico mono">01</span> Dashboard
            </button>
            <button className={`side-link ${view === "products" ? "active" : ""}`} onClick={() => setView("products")}>
              <span className="side-ico mono">02</span> Products
            </button>
            <button className={`side-link ${view === "orders" ? "active" : ""}`} onClick={() => setView("orders")}>
              <span className="side-ico mono">03</span> Orders
            </button>
          </nav>

          <main className="admin-main">
            {view === "dashboard" && (
              <Dashboard products={products} orders={orders} onViewOrder={(id) => { setViewingOrderId(id); setOrderModalOpen(true); }} />
            )}
            {view === "products" && (
              <ProductsView
                products={products}
                onAdd={() => { setEditingProductId(null); setProductModalOpen(true); }}
                onEdit={(id) => { setEditingProductId(id); setProductModalOpen(true); }}
                onDelete={(id) => { setDeleteTargetId(id); setDeleteModalOpen(true); }}
                onToggleStock={handleToggleStock}
              />
            )}
            {view === "orders" && (
              <OrdersView
                orders={orders}
                onViewOrder={(id) => { setViewingOrderId(id); setOrderModalOpen(true); }}
                onDeleteOrder={(id) => { setDeleteOrderTargetId(id); setOrderDeleteModalOpen(true); }}
              />
            )}
          </main>
        </div>
      </div>

      <ProductModal
        isOpen={isProductModalOpen}
        onClose={() => { setProductModalOpen(false); setEditingProductId(null); }}
        onSave={handleSaveProduct}
        editingProduct={editingProduct}
        categories={categorySuggestions}
      />
      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => { setDeleteModalOpen(false); setDeleteTargetId(null); }}
        onConfirm={handleDeleteConfirm}
        productName={deleteTarget?.name}
      />
      <DeleteModal
        isOpen={isOrderDeleteModalOpen}
        onClose={() => { setOrderDeleteModalOpen(false); setDeleteOrderTargetId(null); }}
        onConfirm={handleDeleteOrderConfirm}
        title="Delete this order?"
        message={deleteOrderTarget ? `Delete order #${String(deleteOrderTarget.id).slice(-8)}? This cannot be undone.` : "Delete this order?"}
        confirmText="Delete order"
      />
      <OrderModal
        isOpen={isOrderModalOpen}
        onClose={() => { setOrderModalOpen(false); setViewingOrderId(null); }}
        order={viewingOrder}
        onStatusChange={handleOrderStatusChange}
      />

      <Toast message={message} show={show} className="toast" />
    </div>
  );
}

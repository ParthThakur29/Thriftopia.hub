import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/storefront/Header.jsx";
import Hero from "../components/storefront/Hero.jsx";
import MarqueeStrip from "../components/storefront/MarqueeStrip.jsx";
import ShopSection from "../components/storefront/ShopSection.jsx";
import AboutSection from "../components/storefront/AboutSection.jsx";
import Footer from "../components/storefront/Footer.jsx";
import CartDrawer from "../components/storefront/CartDrawer.jsx";
import CheckoutModal from "../components/storefront/CheckoutModal.jsx";
import ConfirmModal from "../components/storefront/ConfirmModal.jsx";
import Toast from "../components/Toast.jsx";
import useCart from "../hooks/useCart.js";
import useToast from "../hooks/useToast.js";
import { getProducts, saveOrder, createRazorpayOrder, verifyRazorpayPayment } from "../api/client.js";
import { RAZORPAY_KEY_ID } from "../constants.js";

export default function Storefront() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [activeFilter, setActiveFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortMode, setSortMode] = useState("featured");

  const [isCartOpen, setCartOpen] = useState(false);
  const [isCheckoutOpen, setCheckoutOpen] = useState(false);
  const [isConfirmOpen, setConfirmOpen] = useState(false);
  const [confirmOrderId, setConfirmOrderId] = useState("");

  const { message, show, showToast } = useToast();
  const cart = useCart(products);

  useEffect(() => {
    getProducts()
      .then((data) => setProducts(data))
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(
    () => ["All", ...new Set(products.map((p) => p.cat))],
    [products]
  );

  const visibleProducts = useMemo(() => {
    let items = activeFilter === "All" ? [...products] : products.filter((p) => p.cat === activeFilter);
    if (searchTerm) {
      const term = searchTerm.trim().toLowerCase();
      items = items.filter(
        (p) => p.name.toLowerCase().includes(term) || p.cat.toLowerCase().includes(term)
      );
    }
    if (sortMode === "price-asc") items.sort((a, b) => a.price - b.price);
    if (sortMode === "price-desc") items.sort((a, b) => b.price - a.price);
    return items;
  }, [products, activeFilter, searchTerm, sortMode]);

  const handleCheckoutClick = () => {
    if (cart.cartTotalQty === 0) return;
    setCheckoutOpen(true);
  };

  const handleCheckoutFormSubmit = (customer) => {
    setCheckoutOpen(false);
    launchRazorpay(customer);
  };

  const launchRazorpay = async (customer) => {
    const total = cart.cartTotal;
    const amount = Math.max(100, Math.round(total * 100));
    let paymentCompleted = false;
    let paymentFailed = false;

    if (!RAZORPAY_KEY_ID) {
      showToast("Payment configuration is missing. Please contact support.");
      return;
    }

    if (total <= 0) {
      return;
    }

    if (typeof window.Razorpay === "undefined") {
      showToast("Payment gateway failed to load. Please refresh and try again.");
      return;
    }

    let razorpayOrder;
    try {
      razorpayOrder = await createRazorpayOrder({
        amount,
        currency: "INR",
        receipt: `GB-${Date.now()}`,
      });
    } catch (err) {
      const message = err?.response?.data?.detail || err?.message || "Could not start payment. Please try again.";
      showToast(message);
      return;
    }

    const options = {
      key: RAZORPAY_KEY_ID,
      amount,
      currency: razorpayOrder.currency || "INR",
      order_id: razorpayOrder.order_id,
      name: "THRIFTOPIA",
      description: `Order for ${cart.cartTotalQty} item(s)`,
      prefill: { name: customer.name, contact: customer.phone },
      theme: { color: "#A8482E" },
      handler: async (response) => {
        try {
          await verifyRazorpayPayment({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });

          await saveOrder({
            id: response.razorpay_payment_id,
            date: new Date().toISOString(),
            customer,
            items: cart.cartLines.map(({ p, size, color, qty }) => ({
              id: p.id, name: p.name, size, color, qty, price: p.price,
            })),
            subtotal: cart.cartSubtotal,
            shipping: cart.shipping,
            total,
            status: "Paid",
            paymentId: response.razorpay_payment_id,
          });

          setConfirmOrderId(response.razorpay_payment_id);
          setConfirmOpen(true);
          paymentCompleted = true;
          cart.clearCart();
          setCartOpen(false);
        } catch (err) {
          const message = err?.response?.data?.detail || err?.message || "Payment verification failed. Please contact support.";
          showToast(message);
        }
      },
      modal: {
        ondismiss: () => {
          if (!paymentCompleted && !paymentFailed) {
            showToast("Payment popup closed. Your cart is still saved.");
          }
        },
      },
    };
    const rzp = new window.Razorpay(options);
    rzp.on("payment.failed", (response) => {
      paymentFailed = true;
      const description = response?.error?.description || "Payment failed. Please try again.";
      showToast(description);
    });
    rzp.open();
  };

  if (loading) {
    return <div className="wrap" style={{ padding: "80px 24px", textAlign: "center" }}>Loading the rack…</div>;
  }
  if (loadError) {
    return (
      <div className="wrap" style={{ padding: "80px 24px", textAlign: "center" }}>
        Couldn't load products from the server ({loadError}). Is the backend running?
      </div>
    );
  }

  return (
    <>
      <Header cartCount={cart.cartTotalQty} onOpenCart={() => setCartOpen(true)} />
      <Hero />
      <MarqueeStrip />
      <ShopSection
        products={visibleProducts}
        categories={categories}
        activeFilter={activeFilter}
        setActiveFilter={setActiveFilter}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        sortMode={sortMode}
        setSortMode={setSortMode}
        onViewProduct={(id) => navigate(`/shop/${id}`)}
      />
      <AboutSection />
      <Footer />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setCartOpen(false)}
        cartLines={cart.cartLines}
        cartSubtotal={cart.cartSubtotal}
        shipping={cart.shipping}
        cartTotal={cart.cartTotal}
        onChangeQty={cart.changeQty}
        onRemove={cart.removeFromCart}
        onCheckout={handleCheckoutClick}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setCheckoutOpen(false)}
        onSubmit={handleCheckoutFormSubmit}
      />

      <ConfirmModal
        isOpen={isConfirmOpen}
        onClose={() => setConfirmOpen(false)}
        orderId={confirmOrderId}
      />

      <Toast message={message} show={show} />
    </>
  );
}

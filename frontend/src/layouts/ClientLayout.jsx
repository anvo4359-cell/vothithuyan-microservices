import React, { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Cart from "../components/Cart";
import { orderService } from "../services/orderService";
import { parseApiError } from "../services/errorHelper";
import "../styles/client-luxury.css";

const STORAGE_KEY = "boba_client_cart_v1";

export default function ClientLayout() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [customerName, setCustomerName] = useState("Võ Thị Thúy An");
  const [customerPhone, setCustomerPhone] = useState("0912345678");
  const [deliveryAddress, setDeliveryAddress] = useState("123 Nguyễn Văn Cừ, Quận 5, TP.HCM");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore storage errors
    }
  }, [cartItems]);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? "" : cur));
    }, 2600);
  };

  const addToCart = (item) => {
    setCartItems((prev) => {
      const existingIdx = prev.findIndex(
        (p) =>
          p.id === item.id &&
          p.size === item.size &&
          p.sugarLevel === item.sugarLevel &&
          p.iceLevel === item.iceLevel &&
          (p.toppings || "") === (item.toppings || "")
      );
      if (existingIdx >= 0) {
        return prev.map((p, idx) =>
          idx === existingIdx ? { ...p, quantity: p.quantity + item.quantity } : p
        );
      }
      return [...prev, item];
    });
    showToast(`Đã thêm ${item.quantity} ly ${item.name} vào giỏ`);
  };

  const updateCartQuantity = (index, newQty) => {
    if (newQty <= 0) {
      removeCartItem(index);
      return;
    }
    setCartItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, quantity: newQty } : item))
    );
  };

  const removeCartItem = (index) => {
    setCartItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const clearCart = () => setCartItems([]);

  const cartCount = cartItems.reduce((sum, item) => sum + Number(item.quantity || 0), 0);

  const handleDrawerCheckout = async () => {
    if (cartItems.length === 0) return;
    if (!customerName.trim() || !customerPhone.trim()) {
      alert("Vui lòng nhập đầy đủ họ tên và số điện thoại người nhận!");
      return;
    }
    try {
      setSubmitting(true);
      const result = await orderService.create({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        deliveryAddress: deliveryAddress.trim(),
        branchId: 1,
        paymentMethod: "COD",
        items: cartItems.map((p) => ({
          productId: p.id,
          quantity: Number(p.quantity),
          size: p.size || "M",
          sugarLevel: p.sugarLevel || "70%",
          iceLevel: p.iceLevel || "100%",
          toppings: p.toppings || ""
        }))
      });
      clearCart();
      setDrawerOpen(false);
      navigate("/order-success", { state: { order: result } });
    } catch (err) {
      alert(parseApiError(err, "Không thể đặt hàng! Vui lòng kiểm tra Order Service (8082).").message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cl-shell">
      <Header cartCount={cartCount} onOpenCart={() => setDrawerOpen(true)} />

      <main style={{ flex: 1, width: "100%" }}>
        <Outlet
          context={{
            cartCount,
            cartItems,
            addToCart,
            updateCartQuantity,
            removeCartItem,
            clearCart,
            openCart: () => setDrawerOpen(true)
          }}
        />
      </main>

      <Footer />

      {toastMsg && <div className="cl-toast">✦ {toastMsg}</div>}

      {/* Quick Slide-over Cart Drawer */}
      {drawerOpen && (
        <div className="cl-drawer-backdrop" onClick={() => setDrawerOpen(false)}>
          <div className="cl-drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
              <div>
                <div className="cl-serif" style={{ fontSize: "22px", fontWeight: 600 }}>
                  Giỏ hàng của bạn
                </div>
                <div style={{ fontSize: "12.5px", color: "#a99888" }}>
                  BoBa Milk Tea · Giao nóng / lạnh chuẩn công thức
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                style={{
                  border: "1px solid rgba(244,224,200,0.2)",
                  background: "transparent",
                  color: "#f3e4d3",
                  width: "34px",
                  height: "34px",
                  borderRadius: "50%",
                  cursor: "pointer"
                }}
              >
                ✕
              </button>
            </div>

            {cartItems.length > 0 && (
              <div style={{ marginBottom: "16px", display: "flex", flexDirection: "column", gap: "8px" }}>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Họ tên người nhận"
                  className="cl-input"
                />
                <input
                  type="text"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Số điện thoại"
                  className="cl-input"
                />
                <input
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Địa chỉ giao hàng"
                  className="cl-input"
                />
              </div>
            )}

            <Cart
              items={cartItems}
              onRemoveItem={removeCartItem}
              onUpdateQuantity={updateCartQuantity}
              onOrder={handleDrawerCheckout}
              loading={submitting}
              embedded
            />
          </div>
        </div>
      )}
    </div>
  );
}

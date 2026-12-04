import React, { useEffect, useState } from "react";
import { orderService } from "../../services/orderService";
import { parseApiError } from "../../services/errorHelper";

const STEPS = [
  { key: "PENDING", label: "Đã tiếp nhận" },
  { key: "PREPARING", label: "Bếp đang pha chế" },
  { key: "DELIVERING", label: "Đang giao hàng" },
  { key: "COMPLETED", label: "Đã hoàn thành" }
];

export default function OrderTrackingPage() {
  const [searchValue, setSearchValue] = useState("");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async (query = "") => {
    try {
      setLoading(true);
      setErrorMsg("");
      setInfoMsg("");
      const trimmed = query.trim();
      if (!trimmed) {
        const all = await orderService.getAll();
        setOrders([...all].reverse());
      } else if (trimmed.toUpperCase().startsWith("ORD-")) {
        const found = await orderService.getByCode(trimmed.toUpperCase());
        setOrders([found]);
      } else {
        const list = await orderService.getAll({ phone: trimmed });
        setOrders([...list].reverse());
      }
    } catch (err) {
      setOrders([]);
      setErrorMsg(parseApiError(err, "Không tìm thấy đơn hàng hoặc không kết nối được Order Service!").message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadOrders(searchValue);
  };

  const handleCancelOrder = async (order) => {
    if (!window.confirm(`Bạn chắc chắn muốn hủy đơn ${order.orderCode}?`)) return;
    setErrorMsg("");
    setInfoMsg("");
    try {
      const updated = await orderService.updateStatus(order.id, "CANCELLED");
      setOrders((prev) => prev.map((o) => (o.id === order.id ? updated : o)));
      setInfoMsg(`Đã hủy đơn hàng ${order.orderCode} thành công.`);
    } catch (err) {
      setErrorMsg(parseApiError(err, "Không thể hủy đơn hàng!").message);
    }
  };

  return (
    <div className="cl-section" style={{ maxWidth: "960px", paddingTop: "36px" }}>
      <h2 className="cl-section-title" style={{ margin: "0 0 8px 0" }}>Tra Cứu &amp; Theo Dõi Đơn Hàng</h2>
      <p className="cl-section-sub" style={{ margin: "0 0 22px 0" }}>
        Nhập số điện thoại hoặc mã đơn hàng (VD: <code style={{ color: "#f3d4b2" }}>ORD-...</code>) để theo dõi tiến độ pha chế &amp; giao hàng.
      </p>

      <form onSubmit={handleSearch} style={{ display: "flex", gap: "10px", marginBottom: "22px" }}>
        <input
          type="text"
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          placeholder="Nhập số điện thoại hoặc mã đơn ORD-... (để trống để xem tất cả)"
          className="cl-input"
          style={{ flex: 1, padding: "12px 16px" }}
        />
        <button type="submit" className="cl-btn-cream" style={{ padding: "0 24px" }}>
          🔍 Tra cứu
        </button>
      </form>

      {errorMsg && (
        <div style={{ background: "#fee2e2", color: "#b91c1c", padding: "12px 16px", borderRadius: "8px", marginBottom: "16px" }}>
          ⚠️ {errorMsg}
        </div>
      )}
      {infoMsg && (
        <div style={{ background: "#dcfce7", color: "#166534", padding: "12px 16px", borderRadius: "8px", marginBottom: "16px" }}>
          ✅ {infoMsg}
        </div>
      )}

      {loading ? (
        <p style={{ textAlign: "center", padding: "32px", color: "#64748b" }}>Đang tra cứu đơn hàng...</p>
      ) : orders.length === 0 ? (
        <div style={{ background: "white", padding: "36px", borderRadius: "12px", textAlign: "center", color: "#64748b" }}>
          Chưa tìm thấy đơn hàng nào khớp thông tin tra cứu.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          {orders.map((order) => {
            const currentIdx = STEPS.findIndex((s) => s.key === order.status);
            const isCancelled = order.status === "CANCELLED";

            return (
              <div key={order.id} style={{ background: "#fffaf5", color: "#2d1b12", padding: "20px", borderRadius: "16px", boxShadow: "0 10px 30px rgba(0,0,0,0.3)", border: "1px solid #ecdcc9" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "14px" }}>
                  <div>
                    <strong style={{ fontSize: "16px", color: "#b45309" }}>{order.orderCode}</strong>
                    <span style={{ marginLeft: "10px", fontSize: "13px", color: "#64748b" }}>
                      {order.customerName} • {order.customerPhone}
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <strong style={{ fontSize: "16px", color: "#dc2626" }}>
                      {Number(order.totalAmount || 0).toLocaleString("vi-VN")} đ
                    </strong>
                    {order.status === "PENDING" && (
                      <button
                        onClick={() => handleCancelOrder(order)}
                        style={{ background: "#fee2e2", color: "#b91c1c", border: "1px solid #fca5a5", padding: "5px 10px", borderRadius: "6px", fontSize: "12px", fontWeight: 600, cursor: "pointer" }}
                      >
                        Hủy đơn
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                {isCancelled ? (
                  <div style={{ background: "#fee2e2", color: "#991b1b", padding: "8px 12px", borderRadius: "8px", fontSize: "13px", fontWeight: 600, marginBottom: "12px" }}>
                    ❌ Đơn hàng đã bị hủy (CANCELLED)
                  </div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px", marginBottom: "14px" }}>
                    {STEPS.map((st, idx) => {
                      const active = idx <= currentIdx;
                      return (
                        <div key={st.key} style={{
                          padding: "8px 10px",
                          borderRadius: "8px",
                          textAlign: "center",
                          fontSize: "12px",
                          fontWeight: 600,
                          background: active ? "#dcfce7" : "#f1f5f9",
                          color: active ? "#166534" : "#94a3b8",
                          border: active ? "1px solid #86efac" : "1px solid #e2e8f0"
                        }}>
                          {idx + 1}. {st.label}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Items */}
                <div style={{ fontSize: "13px", color: "#334155", background: "#f8fafc", padding: "10px 14px", borderRadius: "8px" }}>
                  {(order.items || []).map((item, idx) => (
                    <div key={item.id || idx} style={{ display: "flex", justifyContent: "space-between", padding: "3px 0" }}>
                      <span>
                        <strong>{item.productName}</strong> × {item.quantity} (Size {item.size}, {item.sugarLevel} đường, {item.iceLevel} đá{item.toppings ? `, +${item.toppings}` : ""})
                      </span>
                      <span>{Number(item.subtotal || 0).toLocaleString("vi-VN")} đ</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

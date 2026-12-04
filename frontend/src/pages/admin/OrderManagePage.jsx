import React, { useEffect, useState } from "react";
import { orderService } from "../../services/orderService";
import { parseApiError } from "../../services/errorHelper";

const STATUS_OPTIONS = [
  { value: "PENDING", label: "Chờ xử lý (PENDING)", bg: "#fef3c7", color: "#92400e" },
  { value: "PREPARING", label: "Đang pha chế (PREPARING)", bg: "#dbeafe", color: "#1e40af" },
  { value: "DELIVERING", label: "Đang giao (DELIVERING)", bg: "#e0e7ff", color: "#3730a3" },
  { value: "COMPLETED", label: "Hoàn thành (COMPLETED)", bg: "#dcfce7", color: "#166534" },
  { value: "CANCELLED", label: "Đã hủy (CANCELLED)", bg: "#fee2e2", color: "#991b1b" }
];

const BRANCH_NAMES = {
  1: "CN Quận 1 – Lê Lợi",
  2: "CN Quận 5 – Nguyễn Văn Cừ",
  3: "CN TP. Thủ Đức – Võ Văn Ngân"
};

export default function OrderManagePage() {
  const [orders, setOrders] = useState([]);
  const [filterStatus, setFilterStatus] = useState("");
  const [keyword, setKeyword] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    loadOrders();
  }, [filterStatus]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const params = filterStatus ? { status: filterStatus } : undefined;
      const data = await orderService.getAll(params);
      setOrders([...data].reverse());
    } catch (err) {
      setErrorMsg(parseApiError(err, "Không thể tải danh sách đơn hàng từ Order Service (8082)!").message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const updated = await orderService.updateStatus(orderId, newStatus);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      if (selectedOrder?.id === orderId) setSelectedOrder(updated);
      setSuccessMsg(`Đã cập nhật trạng thái đơn ${updated.orderCode} sang ${newStatus}!`);
    } catch (err) {
      setErrorMsg(parseApiError(err, "Không thể cập nhật trạng thái đơn hàng!").message);
    }
  };

  const handleDelete = async (order) => {
    if (!window.confirm(`Xóa đơn hàng "${order.orderCode}"?`)) return;
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await orderService.remove(order.id);
      setOrders((prev) => prev.filter((o) => o.id !== order.id));
      if (selectedOrder?.id === order.id) setSelectedOrder(null);
      setSuccessMsg(`Đã xóa đơn hàng ${order.orderCode}!`);
    } catch (err) {
      setErrorMsg(parseApiError(err, "Không thể xóa đơn hàng!").message);
    }
  };

  const visibleOrders = orders.filter((o) => {
    if (!keyword.trim()) return true;
    const kw = keyword.trim().toLowerCase();
    return (
      (o.orderCode || "").toLowerCase().includes(kw) ||
      (o.customerName || "").toLowerCase().includes(kw) ||
      (o.customerPhone || "").toLowerCase().includes(kw)
    );
  });

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h2 style={{ margin: "0 0 4px 0", color: "#3f2417" }}>🧾 Quản Lý Đơn Hàng (Order Service – MongoDB)</h2>
          <p style={{ margin: 0, color: "#8c6f5e", fontSize: "14px" }}>
            Theo dõi đơn hàng phát sinh từ quy trình liên Microservice, cập nhật tiến độ pha chế & giao hàng
          </p>
        </div>
        <button onClick={loadOrders} style={{ background: "#7d472c", color: "white", border: "none", padding: "9px 15px", borderRadius: "8px", cursor: "pointer", fontWeight: 600 }}>
          🔄 Làm mới
        </button>
      </div>

      {errorMsg && (
        <div style={{ background: "#fee2e2", color: "#b91c1c", padding: "12px 16px", borderRadius: "8px", marginBottom: "16px" }}>
          ⚠️ {errorMsg}
        </div>
      )}
      {successMsg && (
        <div style={{ background: "#dcfce7", color: "#166534", padding: "12px 16px", borderRadius: "8px", marginBottom: "16px" }}>
          ✅ {successMsg}
        </div>
      )}

      {/* Filter bar */}
      <div style={{ ...cardStyle, marginBottom: "18px", padding: "14px 18px", display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button
            onClick={() => setFilterStatus("")}
            style={{ ...pillBtn, background: filterStatus === "" ? "#7d472c" : "#f8eee5", color: filterStatus === "" ? "white" : "#5c3c2b" }}
          >
            Tất cả
          </button>
          {STATUS_OPTIONS.map((st) => (
            <button
              key={st.value}
              onClick={() => setFilterStatus(st.value)}
              style={{
                ...pillBtn,
                background: filterStatus === st.value ? st.color : st.bg,
                color: filterStatus === st.value ? "white" : st.color
              }}
            >
              {st.value}
            </button>
          ))}
        </div>

        <input
          type="text"
          placeholder="🔍 Tìm mã đơn, tên, SĐT..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          style={{ padding: "8px 12px", borderRadius: "6px", border: "1px solid #e6d2c0", width: "220px", fontSize: "14px" }}
        />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: selectedOrder ? "minmax(0, 1fr) 360px" : "minmax(0, 1fr)", gap: "20px", alignItems: "start" }}>
        {/* Orders table */}
        <div className="mt-card mt-table-wrap">
          {loading ? (
            <p style={{ color: "#8c6f5e" }}>Đang tải danh sách đơn hàng...</p>
          ) : visibleOrders.length === 0 ? (
            <p style={{ color: "#8c6f5e", textAlign: "center", padding: "28px 0" }}>Không có đơn hàng nào.</p>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
              <thead>
                <tr style={{ background: "#fdf8f3", borderBottom: "2px solid #f0e0d2", textAlign: "left" }}>
                  <th style={thStyle}>Mã đơn</th>
                  <th style={thStyle}>Khách hàng</th>
                  <th style={thStyle}>Chi nhánh</th>
                  <th style={thStyle}>Tổng tiền</th>
                  <th style={thStyle}>Trạng thái</th>
                  <th style={{ ...thStyle, textAlign: "right" }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {visibleOrders.map((order) => (
                  <tr
                    key={order.id}
                    style={{
                      borderBottom: "1px solid #f8eee5",
                      background: selectedOrder?.id === order.id ? "#fffbeb" : "transparent"
                    }}
                  >
                    <td style={{ ...tdStyle, fontWeight: 700, color: "#b45309" }}>{order.orderCode}</td>
                    <td style={tdStyle}>
                      <div style={{ fontWeight: 600 }}>{order.customerName}</div>
                      <div style={{ fontSize: "12px", color: "#8c6f5e" }}>{order.customerPhone}</div>
                    </td>
                    <td style={{ ...tdStyle, fontSize: "13px" }}>
                      {BRANCH_NAMES[order.branchId] || `Chi nhánh #${order.branchId || 1}`}
                    </td>
                    <td style={{ ...tdStyle, fontWeight: 700, color: "#dc2626", whiteSpace: "nowrap" }}>
                      {Number(order.totalAmount || 0).toLocaleString("vi-VN")} đ
                    </td>
                    <td style={tdStyle}>
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        style={{ padding: "5px 8px", borderRadius: "6px", border: "1px solid #e6d2c0", fontSize: "13px", fontWeight: 600 }}
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st.value} value={st.value}>{st.value}</option>
                        ))}
                      </select>
                    </td>
                    <td style={{ ...tdStyle, textAlign: "right", whiteSpace: "nowrap" }}>
                      <button
                        onClick={() => setSelectedOrder(order)}
                        style={{ background: "#0369a1", color: "white", border: "none", padding: "5px 10px", borderRadius: "5px", cursor: "pointer", marginRight: "6px", fontSize: "12px" }}
                      >
                        Chi tiết
                      </button>
                      <button
                        onClick={() => handleDelete(order)}
                        style={{ background: "#dc2626", color: "white", border: "none", padding: "5px 10px", borderRadius: "5px", cursor: "pointer", fontSize: "12px" }}
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Order Detail Drawer */}
        {selectedOrder && (
          <div style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", borderBottom: "1px solid #f0e0d2", paddingBottom: "10px" }}>
              <h3 style={{ margin: 0, fontSize: "16px", color: "#b45309" }}>Chi tiết đơn {selectedOrder.orderCode}</h3>
              <button onClick={() => setSelectedOrder(null)} style={{ background: "none", border: "none", fontSize: "18px", cursor: "pointer", color: "#8c6f5e" }}>✕</button>
            </div>

            <div style={{ fontSize: "13px", lineHeight: 1.7, color: "#5c3c2b", marginBottom: "14px" }}>
              <div><strong>Khách hàng:</strong> {selectedOrder.customerName}</div>
              <div><strong>Số điện thoại:</strong> {selectedOrder.customerPhone}</div>
              <div><strong>Địa chỉ giao:</strong> {selectedOrder.deliveryAddress || "Nhận tại quầy"}</div>
              <div><strong>Chi nhánh:</strong> {BRANCH_NAMES[selectedOrder.branchId] || `CN #${selectedOrder.branchId || 1}`}</div>
              <div><strong>Thanh toán:</strong> {selectedOrder.paymentMethod || "COD"}</div>
              {selectedOrder.createdAt && (
                <div><strong>Thời gian đặt:</strong> {new Date(selectedOrder.createdAt).toLocaleString("vi-VN")}</div>
              )}
            </div>

            <h4 style={{ margin: "0 0 8px 0", fontSize: "14px", color: "#7d472c" }}>
              Danh sách ly ({selectedOrder.items?.length || 0}):
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "14px" }}>
              {(selectedOrder.items || []).map((item, idx) => (
                <div key={item.id || idx} style={{ background: "#fdf8f3", padding: "10px", borderRadius: "8px", border: "1px solid #f0e0d2", fontSize: "13px" }}>
                  <div style={{ fontWeight: 700, color: "#3f2417" }}>{item.productName} × {item.quantity}</div>
                  <div style={{ color: "#8c6f5e", fontSize: "12px", marginTop: "2px" }}>
                    Size {item.size} • {item.sugarLevel} đường • {item.iceLevel} đá
                  </div>
                  {item.toppings && (
                    <div style={{ color: "#9b5e3f", fontSize: "12px" }}>Topping: {item.toppings}</div>
                  )}
                  <div style={{ marginTop: "4px", fontWeight: 600, color: "#dc2626" }}>
                    {Number(item.unitPrice || 0).toLocaleString("vi-VN")} đ × {item.quantity} = {Number(item.subtotal || 0).toLocaleString("vi-VN")} đ
                  </div>
                </div>
              ))}
            </div>

            <div style={{ borderTop: "2px dashed #e6d2c0", paddingTop: "10px", display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "16px" }}>
              <span>Tổng thanh toán:</span>
              <span style={{ color: "#dc2626" }}>{Number(selectedOrder.totalAmount || 0).toLocaleString("vi-VN")} đ</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const cardStyle = { background: "rgba(255,255,255,0.94)", padding: "20px", borderRadius: "18px", boxShadow: "0 6px 20px rgba(124,58,237,0.06)", border: "1px solid #f7ece2" };
const pillBtn = { border: "none", padding: "6px 12px", borderRadius: "16px", cursor: "pointer", fontSize: "12px", fontWeight: 600 };
const thStyle = { padding: "10px 12px", color: "#6e4e3d", fontWeight: 600 };
const tdStyle = { padding: "10px 12px", color: "#7d472c" };

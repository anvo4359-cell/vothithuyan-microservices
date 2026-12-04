import React from "react";
import { useLocation, Link } from "react-router-dom";

export default function OrderSuccessPage() {
  const location = useLocation();
  const order = location.state?.order;

  return (
    <div className="cl-section" style={{ paddingTop: "40px" }}>
    <div style={{ maxWidth: "620px", margin: "0 auto", textAlign: "center", background: "#fffaf5", color: "#2d1b12", padding: "36px", borderRadius: "22px", boxShadow: "0 20px 50px rgba(0,0,0,0.45)" }}>
      <div style={{ fontSize: "58px", marginBottom: "10px" }}>🎉</div>
      <h2 style={{ color: "#166534", margin: "0 0 10px 0" }}>Đặt Hàng Thành Công!</h2>
      <p style={{ color: "#6e4e3d", marginBottom: "22px", lineHeight: 1.6 }}>
        Đơn hàng của bạn đã được lưu trên <strong>Order Service (MongoDB)</strong> và tự động gửi bất đồng bộ qua <strong>RabbitMQ</strong> (<code>order.exchange</code> → <code>kitchen.order.queue</code>) xuống Màn hình Bếp KDS.
      </p>

      {order && (
        <div style={{ background: "#f8fafc", padding: "20px", borderRadius: "12px", textAlign: "left", marginBottom: "24px", border: "1px solid #e2e8f0", fontSize: "14px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
            <span style={{ color: "#64748b" }}>Mã đơn hàng:</span>
            <strong style={{ color: "#b45309" }}>{order.orderCode}</strong>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
            <span style={{ color: "#64748b" }}>Khách hàng:</span>
            <strong>{order.customerName} ({order.customerPhone})</strong>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
            <span style={{ color: "#64748b" }}>Thanh toán:</span>
            <strong>{order.paymentMethod || "COD"}</strong>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
            <span style={{ color: "#64748b" }}>Trạng thái:</span>
            <span style={{ background: "#fef3c7", color: "#92400e", padding: "2px 9px", borderRadius: "10px", fontSize: "12px", fontWeight: "bold" }}>
              {order.status}
            </span>
          </div>

          {order.items && order.items.length > 0 && (
            <div style={{ borderTop: "1px dashed #cbd5e1", paddingTop: "10px", marginBottom: "10px", fontSize: "13px" }}>
              {order.items.map((item, idx) => (
                <div key={item.id || idx} style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                  <span>{item.productName} × {item.quantity} (Size {item.size})</span>
                  <span>{Number(item.subtotal || 0).toLocaleString("vi-VN")} đ</span>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "space-between", paddingTop: "10px", borderTop: "2px dashed #cbd5e1" }}>
            <span style={{ fontSize: "15px", fontWeight: "bold" }}>Tổng tiền thanh toán:</span>
            <strong style={{ fontSize: "18px", color: "#dc2626" }}>
              {Number(order.totalAmount || 0).toLocaleString("vi-VN")} đ
            </strong>
          </div>
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "center", gap: "12px", flexWrap: "wrap" }}>
        <Link
          to="/orders"
          style={{
            background: "#b45309",
            color: "white",
            padding: "11px 22px",
            borderRadius: "8px",
            textDecoration: "none",
            fontWeight: "bold"
          }}
        >
          📦 Theo dõi đơn hàng
        </Link>
        <Link
          to="/products"
          style={{
            background: "#f1f5f9",
            color: "#334155",
            padding: "11px 22px",
            borderRadius: "8px",
            textDecoration: "none",
            fontWeight: "bold"
          }}
        >
          🧋 Tiếp tục đặt món
        </Link>
      </div>
    </div>
    </div>
  );
}

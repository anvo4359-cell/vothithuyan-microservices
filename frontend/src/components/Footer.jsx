import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer
      style={{
        background: "#0d0b09",
        color: "#c5b5a6",
        borderTop: "1px solid rgba(244, 224, 200, 0.08)",
        padding: "32px 24px",
        marginTop: "auto"
      }}
    >
      <div
        style={{
          maxWidth: "1320px",
          margin: "0 auto",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px"
        }}
      >
        <div>
          <div
            className="cl-serif"
            style={{ fontSize: "20px", fontWeight: 600, color: "#f8efe5" }}
          >
            BoBa Milk Tea
          </div>
          <div style={{ fontSize: "12.5px", color: "#988778", marginTop: "4px" }}>
            © 2026 BoBa Milk Tea · Hệ Thống Chuỗi Cửa Hàng Trà Sữa Thủ Công
          </div>
        </div>

        <div style={{ display: "flex", gap: "18px", fontSize: "13px", alignItems: "center" }}>
          <Link to="/" style={{ color: "#cbbba9", textDecoration: "none" }}>
            Bàn trưng bày
          </Link>
          <Link to="/products" style={{ color: "#cbbba9", textDecoration: "none" }}>
            Thực đơn
          </Link>
          <Link to="/orders" style={{ color: "#cbbba9", textDecoration: "none" }}>
            Tra cứu đơn
          </Link>
          <Link to="/admin" style={{ color: "#e8c49e", textDecoration: "none", fontWeight: 600 }}>
            Trang Quản trị →
          </Link>
        </div>

        <div style={{ fontSize: "12px", color: "#7f7063" }}>
          Thực hành Lập trình Web 3 – Microservice · Võ Thị Thúy An
        </div>
      </div>
    </footer>
  );
}

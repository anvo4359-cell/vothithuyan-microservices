import React from "react";
import { Link, NavLink } from "react-router-dom";

export default function Header({ cartCount = 0, onOpenCart }) {
  return (
    <header className="cl-header">
      <Link to="/" className="cl-brand-link">
        <img
          src="/images/boba-cup.jpg"
          alt="BoBa Milk Tea"
          className="cl-brand-mark"
        />
        <div>
          <div className="cl-brand-title">BoBa Milk Tea</div>
          <div className="cl-brand-tag">Artisanal Tea House</div>
        </div>
      </Link>

      <nav className="cl-nav">
        <NavLink
          to="/"
          end
          className={({ isActive }) => `cl-nav-link${isActive ? " active" : ""}`}
        >
          Trang chủ
        </NavLink>
        <NavLink
          to="/products"
          className={({ isActive }) => `cl-nav-link${isActive ? " active" : ""}`}
        >
          Thực đơn
        </NavLink>
        <NavLink
          to="/orders"
          className={({ isActive }) => `cl-nav-link${isActive ? " active" : ""}`}
        >
          Tra cứu đơn hàng
        </NavLink>

        <Link to="/admin" className="cl-admin-pill">
          Quản trị
        </Link>

        <button
          type="button"
          onClick={onOpenCart}
          className="cl-cart-pill"
        >
          <span>Giỏ hàng</span>
          <span
            style={{
              background: "#1b1410",
              color: "#f4e5d4",
              borderRadius: "999px",
              padding: "1px 8px",
              fontSize: "11.5px",
              fontWeight: 700
            }}
          >
            {cartCount}
          </span>
        </button>
      </nav>
    </header>
  );
}

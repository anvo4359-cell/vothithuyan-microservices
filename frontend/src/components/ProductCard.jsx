import React, { useState } from "react";
import { Link } from "react-router-dom";
import { resolveClientDrinkImage } from "./InteractiveDrinkTable";

export default function ProductCard({ product, toppings = [], onAddToCart, index = 0 }) {
  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState("M");
  const [sugarLevel, setSugarLevel] = useState("70%");
  const [iceLevel, setIceLevel] = useState("100%");
  const [selectedTopping, setSelectedTopping] = useState("");

  const imgSrc = resolveClientDrinkImage(product.name, product.imageUrl, index);
  const unitPrice = Number(product.price || 0) + (size === "L" ? 8000 : 0);

  const handleAdd = () => {
    onAddToCart({
      id: product.id,
      name: product.name,
      price: unitPrice,
      quantity: Number(quantity),
      size,
      sugarLevel,
      iceLevel,
      toppings: selectedTopping,
      imageUrl: imgSrc
    });
    setQuantity(1);
  };

  return (
    <div className="cl-card" style={{ display: "flex", flexDirection: "column" }}>
      <Link to={`/products/${product.id}`} style={{ position: "relative", display: "block", overflow: "hidden" }}>
        <img
          src={imgSrc}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src = "/images/boba-cup.jpg";
          }}
          style={{ width: "100%", height: "210px", objectFit: "cover", display: "block" }}
        />
        {product.categoryName && (
          <span
            style={{
              position: "absolute",
              top: "12px",
              left: "12px",
              background: "rgba(18, 14, 11, 0.78)",
              backdropFilter: "blur(8px)",
              color: "#f2dec8",
              fontSize: "11px",
              fontWeight: 600,
              padding: "4px 10px",
              borderRadius: "999px",
              border: "1px solid rgba(244, 224, 200, 0.22)"
            }}
          >
            {product.categoryName}
          </span>
        )}
      </Link>

      <div style={{ padding: "16px", display: "flex", flexDirection: "column", flex: 1 }}>
        <Link to={`/products/${product.id}`} style={{ textDecoration: "none", color: "#faf2e8" }}>
          <h3 className="cl-serif" style={{ margin: "0 0 6px 0", fontSize: "19px", fontWeight: 600 }}>
            {product.name}
          </h3>
        </Link>
        <p style={{ margin: "0 0 12px 0", color: "#a59586", fontSize: "12.5px", lineHeight: 1.5, flex: 1 }}>
          {product.description || "Hương vị trà thơm ngon kết hợp sữa thanh mát chuẩn BoBa Milk Tea"}
        </p>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
          <div style={{ fontSize: "18px", fontWeight: 700, color: "#ecc9a2" }}>
            {unitPrice.toLocaleString("vi-VN")}đ
          </div>
          <Link
            to={`/products/${product.id}`}
            style={{ fontSize: "12px", color: "#d7b693", textDecoration: "none", fontWeight: 600 }}
          >
            Chi tiết →
          </Link>
        </div>

        {/* Size chips */}
        <div style={{ display: "flex", gap: "6px", marginBottom: "8px" }}>
          {[
            { val: "M", label: "Size M" },
            { val: "L", label: "Size L (+8k)" }
          ].map((opt) => (
            <button
              key={opt.val}
              type="button"
              onClick={() => setSize(opt.val)}
              className={`cl-chip-btn${size === opt.val ? " active" : ""}`}
              style={{ flex: 1, padding: "5px 8px", fontSize: "11.5px" }}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Đường, Đá, Topping */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", marginBottom: "8px" }}>
          <select value={sugarLevel} onChange={(e) => setSugarLevel(e.target.value)} style={darkSelect}>
            <option value="100%">100% đường</option>
            <option value="70%">70% đường</option>
            <option value="50%">50% đường</option>
            <option value="30%">30% đường</option>
            <option value="0%">0% đường</option>
          </select>

          <select value={iceLevel} onChange={(e) => setIceLevel(e.target.value)} style={darkSelect}>
            <option value="100%">100% đá</option>
            <option value="50%">50% đá</option>
            <option value="0%">Không đá</option>
          </select>
        </div>

        <select
          value={selectedTopping}
          onChange={(e) => setSelectedTopping(e.target.value)}
          style={{ ...darkSelect, marginBottom: "12px" }}
        >
          <option value="">Không topping</option>
          {toppings.map((t) => (
            <option key={t.id} value={t.name}>
              + {t.name}
            </option>
          ))}
        </select>

        {/* Số lượng & nút Thêm */}
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <input
            type="number"
            min="1"
            max="99"
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
            style={{
              width: "54px",
              padding: "9px 6px",
              textAlign: "center",
              borderRadius: "999px",
              border: "1px solid rgba(244, 224, 200, 0.2)",
              background: "#120f0d",
              color: "#faf2e8",
              fontWeight: 700,
              fontSize: "13px"
            }}
          />
          <button
            type="button"
            onClick={handleAdd}
            className="cl-btn-cream"
            style={{ flex: 1, justifyContent: "center", padding: "10px 14px", fontSize: "13px" }}
          >
            + Thêm vào giỏ
          </button>
        </div>
      </div>
    </div>
  );
}

const darkSelect = {
  width: "100%",
  padding: "6px 8px",
  borderRadius: "10px",
  border: "1px solid rgba(244, 224, 200, 0.16)",
  background: "#13100e",
  color: "#eadbc9",
  fontSize: "12px",
  fontFamily: "inherit",
  outline: "none"
};

import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { productService } from "../../services/productService";
import { toppingService } from "../../services/toppingService";
import { recipeService } from "../../services/recipeService";
import { orderService } from "../../services/orderService";
import { parseApiError } from "../../services/errorHelper";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [toppings, setToppings] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [size, setSize] = useState("M");
  const [sugarLevel, setSugarLevel] = useState("100%");
  const [iceLevel, setIceLevel] = useState("100%");
  const [selectedTopping, setSelectedTopping] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState("Võ Thị Thúy An");
  const [customerPhone, setCustomerPhone] = useState("0912345678");
  const [deliveryAddress, setDeliveryAddress] = useState("123 Nguyễn Văn Cừ, Quận 5, TP.HCM");

  useEffect(() => {
    loadDetail();
  }, [id]);

  const loadDetail = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const [prod, tops, recs] = await Promise.all([
        productService.getById(id),
        toppingService.getAll({ inStockOnly: true }).catch(() => []),
        recipeService.getByProductId(id).catch(() => [])
      ]);
      setProduct(prod);
      setToppings(tops);
      setRecipes(recs);
    } catch (err) {
      setErrorMsg(parseApiError(err, "Không tìm thấy thông tin sản phẩm!").message);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickOrder = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const result = await orderService.create({
        customerName,
        customerPhone,
        deliveryAddress,
        branchId: 1,
        paymentMethod: "COD",
        items: [{
          productId: product.id,
          quantity: Number(quantity),
          size,
          sugarLevel,
          iceLevel,
          toppings: selectedTopping
        }]
      });
      navigate("/order-success", { state: { order: result } });
    } catch (err) {
      alert(parseApiError(err, "Không thể đặt hàng!").message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p style={{ textAlign: "center", padding: "48px", color: "#64748b" }}>Đang tải chi tiết món...</p>;
  }

  if (errorMsg || !product) {
    return (
      <div style={{ textAlign: "center", padding: "48px" }}>
        <p style={{ color: "#dc2626", marginBottom: "16px" }}>⚠️ {errorMsg || "Không tìm thấy sản phẩm."}</p>
        <Link to="/products" style={{ color: "#b45309", fontWeight: 600 }}>← Quay lại thực đơn</Link>
      </div>
    );
  }

  return (
    <div className="cl-section" style={{ paddingTop: "32px" }}>
      <Link to="/products" style={{ display: "inline-block", marginBottom: "18px", color: "#e5c099", textDecoration: "none", fontWeight: 600 }}>
        ← Quay lại Thực đơn
      </Link>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "32px", background: "#fffaf5", color: "#2d1b12", padding: "28px", borderRadius: "22px", boxShadow: "0 20px 50px rgba(0,0,0,0.45)" }}>
        {/* Left: Image & Standard Recipe */}
        <div>
          <img
            src={product.imageUrl || "https://images.unsplash.com/photo-1558857563-b37cf52db0f1?w=600"}
            alt={product.name}
            style={{ width: "100%", height: "360px", objectFit: "cover", borderRadius: "12px", marginBottom: "18px" }}
          />

          {recipes.length > 0 && (
            <div style={{ background: "#fffbeb", padding: "14px 16px", borderRadius: "10px", border: "1px solid #fde68a" }}>
              <h4 style={{ margin: "0 0 8px 0", color: "#92400e", fontSize: "14px" }}>🧪 Thành phần pha chế chuẩn (KDS)</h4>
              <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "13px", color: "#78350f", lineHeight: 1.7 }}>
                {recipes.map((r) => (
                  <li key={r.id}>
                    <strong>{r.ingredientName}</strong>: {r.quantity} {r.unit} {r.notes ? `(${r.notes})` : ""}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right: Info & Quick Order Form */}
        <form onSubmit={handleQuickOrder}>
          {product.categoryName && (
            <span style={{ background: "#fef3c7", color: "#92400e", padding: "4px 10px", borderRadius: "12px", fontSize: "12px", fontWeight: 600 }}>
              {product.categoryName}
            </span>
          )}
          <h1 style={{ margin: "10px 0 8px 0", fontSize: "28px", color: "#0f172a" }}>{product.name}</h1>
          <p style={{ color: "#64748b", margin: "0 0 14px 0", lineHeight: 1.6 }}>
            {product.description || "Thức uống trà sữa được pha chế chuẩn định lượng."}
          </p>
          <div style={{ fontSize: "26px", fontWeight: 700, color: "#dc2626", marginBottom: "18px" }}>
            {Number(product.price).toLocaleString("vi-VN")} đ
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "14px" }}>
            <div>
              <label style={labelStyle}>Kích cỡ (Size)</label>
              <select value={size} onChange={(e) => setSize(e.target.value)} style={inputStyle}>
                <option value="M">Size M (Vừa)</option>
                <option value="L">Size L (Lớn)</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Mức đường</label>
              <select value={sugarLevel} onChange={(e) => setSugarLevel(e.target.value)} style={inputStyle}>
                <option value="100%">100% đường</option>
                <option value="70%">70% đường</option>
                <option value="50%">50% đường</option>
                <option value="30%">30% đường</option>
                <option value="0%">0% đường</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Mức đá</label>
              <select value={iceLevel} onChange={(e) => setIceLevel(e.target.value)} style={inputStyle}>
                <option value="100%">100% đá</option>
                <option value="50%">50% đá</option>
                <option value="0%">Không đá</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Topping đi kèm</label>
              <select value={selectedTopping} onChange={(e) => setSelectedTopping(e.target.value)} style={inputStyle}>
                <option value="">Không thêm topping</option>
                {toppings.map((t) => (
                  <option key={t.id} value={t.name}>{t.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "100px 1fr 1fr", gap: "10px", marginBottom: "12px" }}>
            <div>
              <label style={labelStyle}>Số lượng</label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Họ tên</label>
              <input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Số điện thoại</label>
              <input type="text" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} style={inputStyle} />
            </div>
          </div>

          <div style={{ marginBottom: "18px" }}>
            <label style={labelStyle}>Địa chỉ giao hàng</label>
            <input type="text" value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} style={inputStyle} />
          </div>

          <button
            type="submit"
            disabled={submitting}
            style={{
              width: "100%",
              background: submitting ? "#94a3b8" : "#b45309",
              color: "white",
              border: "none",
              padding: "13px",
              borderRadius: "8px",
              fontSize: "16px",
              fontWeight: "bold",
              cursor: submitting ? "not-allowed" : "pointer"
            }}
          >
            {submitting
              ? "Đang gửi đơn..."
              : `🧋 Đặt ngay (${(Number(product.price) * quantity).toLocaleString("vi-VN")} đ)`}
          </button>
        </form>
      </div>
    </div>
  );
}

const labelStyle = { display: "block", fontSize: "12px", fontWeight: 600, color: "#475569", marginBottom: "4px" };
const inputStyle = { width: "100%", padding: "8px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "14px", boxSizing: "border-box" };

import React, { useState, useEffect } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { productService } from "../../services/productService";
import { categoryService } from "../../services/categoryService";
import { toppingService } from "../../services/toppingService";
import { orderService } from "../../services/orderService";
import { parseApiError } from "../../services/errorHelper";
import ProductCard from "../../components/ProductCard";
import Cart from "../../components/Cart";

const BRANCHES = [
  { id: 1, name: "Chi nhánh Quận 1 – 45 Lê Lợi" },
  { id: 2, name: "Chi nhánh Quận 5 – 123 Nguyễn Văn Cừ" },
  { id: 3, name: "Chi nhánh Thủ Đức – 210 Võ Văn Ngân" }
];

export default function ProductListPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [toppings, setToppings] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  // Thông tin đặt hàng
  const [branchId, setBranchId] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [customerName, setCustomerName] = useState("Võ Thị Thúy An");
  const [customerPhone, setCustomerPhone] = useState("0912345678");
  const [deliveryAddress, setDeliveryAddress] = useState("123 Nguyễn Văn Cừ, Quận 5, TP.HCM");

  const navigate = useNavigate();
  const {
    cartItems = [],
    addToCart,
    updateCartQuantity,
    removeCartItem,
    clearCart
  } = useOutletContext() || {};

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setFetching(true);
      setErrorMsg("");
      const [prods, cats, tops] = await Promise.all([
        productService.getAll({ activeOnly: true }),
        categoryService.getAll({ activeOnly: true }).catch(() => []),
        toppingService.getAll({ inStockOnly: true }).catch(() => [])
      ]);
      setProducts(prods);
      setCategories(cats);
      setToppings(tops);
    } catch (err) {
      console.error("Lỗi khi tải thực đơn:", err);
      setErrorMsg("Không thể kết nối đến Menu Service (Port 8081). Vui lòng đảm bảo Backend đang chạy!");
    } finally {
      setFetching(false);
    }
  };

  const handleCreateOrder = async () => {
    if (cartItems.length === 0) {
      alert("Vui lòng chọn sản phẩm vào giỏ hàng trước!");
      return;
    }
    if (!customerName.trim() || !customerPhone.trim()) {
      alert("Vui lòng nhập đầy đủ họ tên và số điện thoại người nhận!");
      return;
    }

    const orderData = {
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryAddress: deliveryAddress.trim(),
      branchId: Number(branchId),
      paymentMethod,
      items: cartItems.map((p) => ({
        productId: p.id,
        quantity: Number(p.quantity),
        size: p.size,
        sugarLevel: p.sugarLevel,
        iceLevel: p.iceLevel,
        toppings: p.toppings || ""
      }))
    };

    try {
      setLoading(true);
      const result = await orderService.create(orderData);
      clearCart?.();
      navigate("/order-success", { state: { order: result } });
    } catch (error) {
      const parsed = parseApiError(error, "Không thể đặt hàng! Vui lòng kiểm tra Order Service (8082).");
      alert(parsed.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchCat = !selectedCategory || String(p.categoryId) === selectedCategory;
    const matchSearch =
      !searchKeyword.trim() ||
      p.name.toLowerCase().includes(searchKeyword.trim().toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="cl-section" style={{ paddingTop: "36px" }}>
      <div style={{ marginBottom: "24px" }}>
        <div
          style={{
            fontSize: "11.5px",
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: "#d6b38f",
            fontWeight: 600,
            marginBottom: "6px"
          }}
        >
          BoBa Milk Tea Menu
        </div>
        <h2 className="cl-section-title">Thực Đơn Trà Sữa Thủ Công</h2>
        <p className="cl-section-sub">
          Chọn chi nhánh, tùy chỉnh size, đường, đá và topping yêu thích — đồng bộ thẳng tới Bếp KDS.
        </p>
      </div>

      {/* Bộ lọc danh mục & Tìm kiếm */}
      <div
        style={{
          background: "#1b1714",
          padding: "14px 18px",
          borderRadius: "18px",
          border: "1px solid rgba(244, 224, 200, 0.1)",
          marginBottom: "26px",
          display: "flex",
          flexWrap: "wrap",
          gap: "12px",
          alignItems: "center",
          justifyContent: "space-between"
        }}
      >
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => setSelectedCategory("")}
            className={`cl-chip-btn${selectedCategory === "" ? " active" : ""}`}
          >
            Tất cả ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(String(cat.id))}
              className={`cl-chip-btn${selectedCategory === String(cat.id) ? " active" : ""}`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <input
          type="text"
          placeholder="Tìm món trà sữa..."
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
          className="cl-input"
          style={{ width: "240px", borderRadius: "999px", padding: "8px 16px" }}
        />
      </div>

      {errorMsg && (
        <div
          style={{
            background: "rgba(185, 28, 28, 0.16)",
            color: "#fca5a5",
            border: "1px solid rgba(248, 113, 113, 0.3)",
            padding: "12px 16px",
            borderRadius: "12px",
            marginBottom: "22px",
            fontSize: "13.5px"
          }}
        >
          ⚠️ {errorMsg}
        </div>
      )}

      {fetching ? (
        <p style={{ textAlign: "center", padding: "56px 0", color: "#a59484" }}>
          Đang tải thực đơn BoBa Milk Tea...
        </p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) 360px",
            gap: "26px",
            alignItems: "start"
          }}
          className="cl-menu-layout"
        >
          {/* Cột danh sách món */}
          <div>
            {filteredProducts.length === 0 ? (
              <div
                style={{
                  background: "#1b1714",
                  padding: "44px",
                  borderRadius: "18px",
                  border: "1px solid rgba(244, 224, 200, 0.1)",
                  textAlign: "center",
                  color: "#a59484"
                }}
              >
                Không tìm thấy món phù hợp với từ khóa hoặc danh mục đã chọn.
              </div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(245px, 1fr))",
                  gap: "18px"
                }}
              >
                {filteredProducts.map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={idx}
                    toppings={toppings}
                    onAddToCart={addToCart}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Cột thông tin giao hàng & giỏ hàng */}
          <div>
            <div
              style={{
                background: "#1b1714",
                padding: "18px",
                borderRadius: "20px",
                border: "1px solid rgba(244, 224, 200, 0.12)",
                marginBottom: "18px"
              }}
            >
              <h4
                className="cl-serif"
                style={{ margin: "0 0 14px 0", fontSize: "18px", fontWeight: 600, color: "#faf2e8" }}
              >
                Thông tin giao hàng
              </h4>

              <label style={labelStyle}>Chi nhánh phục vụ</label>
              <select
                value={branchId}
                onChange={(e) => setBranchId(Number(e.target.value))}
                className="cl-input"
                style={{ marginBottom: "10px" }}
              >
                {BRANCHES.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>

              <label style={labelStyle}>Họ tên người nhận</label>
              <input
                type="text"
                placeholder="Họ tên người nhận"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="cl-input"
                style={{ marginBottom: "10px" }}
              />

              <label style={labelStyle}>Số điện thoại</label>
              <input
                type="text"
                placeholder="Số điện thoại"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="cl-input"
                style={{ marginBottom: "10px" }}
              />

              <label style={labelStyle}>Địa chỉ giao hàng</label>
              <input
                type="text"
                placeholder="Địa chỉ giao hàng"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                className="cl-input"
                style={{ marginBottom: "10px" }}
              />

              <label style={labelStyle}>Phương thức thanh toán</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="cl-input"
              >
                <option value="COD">Thanh toán khi nhận hàng (COD)</option>
                <option value="MOMO">Ví điện tử MoMo</option>
                <option value="VNPAY">Cổng thanh toán VNPAY</option>
              </select>
            </div>

            <Cart
              items={cartItems}
              onRemoveItem={removeCartItem}
              onUpdateQuantity={updateCartQuantity}
              onOrder={handleCreateOrder}
              loading={loading}
            />
          </div>
        </div>
      )}
    </div>
  );
}

const labelStyle = {
  display: "block",
  fontSize: "11.5px",
  color: "#b3a190",
  marginBottom: "4px",
  fontWeight: 600
};

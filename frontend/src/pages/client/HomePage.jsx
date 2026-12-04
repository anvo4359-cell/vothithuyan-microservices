import React, { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { productService } from "../../services/productService";
import { toppingService } from "../../services/toppingService";
import InteractiveDrinkTable, { resolveClientDrinkImage } from "../../components/InteractiveDrinkTable";

export default function HomePage() {
  const { addToCart } = useOutletContext() || {};
  const [products, setProducts] = useState([]);
  const [toppings, setToppings] = useState([]);

  useEffect(() => {
    Promise.allSettled([
      productService.getAll({ activeOnly: true }),
      toppingService.getAll({ inStockOnly: true })
    ]).then(([prodRes, topRes]) => {
      if (prodRes.status === "fulfilled" && Array.isArray(prodRes.value)) {
        setProducts(prodRes.value);
      }
      if (topRes.status === "fulfilled" && Array.isArray(topRes.value)) {
        setToppings(topRes.value);
      }
    });
  }, []);

  const featuredList = products.slice(0, 6);

  return (
    <div>
      {/* 1. Full-Screen Interactive Rotating Wooden Table Showcase */}
      <InteractiveDrinkTable
        products={products}
        toppings={toppings}
        onAddToCart={addToCart}
      />

      {/* 2. Featured Collection Grid (when live API has items) */}
      {featuredList.length > 0 && (
        <section className="cl-section">
          <div className="cl-section-header">
            <div>
              <div style={{ fontSize: "11.5px", letterSpacing: "0.16em", textTransform: "uppercase", color: "#d5b491", fontWeight: 600, marginBottom: "8px" }}>
                Tuyển tập hôm nay
              </div>
              <h2 className="cl-section-title">Thực Đơn Nổi Bật</h2>
              <p className="cl-section-sub">
                Pha chế tươi mới theo công thức chuẩn định lượng, đồng bộ trực tiếp đến màn hình Bếp KDS.
              </p>
            </div>
            <Link to="/products" className="cl-btn-ghost">
              Xem toàn bộ thực đơn →
            </Link>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))",
              gap: "22px"
            }}
          >
            {featuredList.map((p, idx) => {
              const imgSrc = resolveClientDrinkImage(p.name, p.imageUrl, idx);
              return (
                <div key={p.id} className="cl-card" style={{ display: "flex", flexDirection: "column" }}>
                  <Link to={`/products/${p.id}`} style={{ position: "relative", display: "block", overflow: "hidden" }}>
                    <img
                      src={imgSrc}
                      alt={p.name}
                      style={{
                        width: "100%",
                        height: "230px",
                        objectFit: "cover",
                        display: "block"
                      }}
                    />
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
                        padding: "5px 11px",
                        borderRadius: "999px",
                        border: "1px solid rgba(244, 224, 200, 0.2)"
                      }}
                    >
                      {p.categoryName || "BoBa Signature"}
                    </span>
                  </Link>

                  <div style={{ padding: "18px", display: "flex", flexDirection: "column", flex: 1 }}>
                    <Link
                      to={`/products/${p.id}`}
                      style={{ textDecoration: "none", color: "#faf2e8" }}
                    >
                      <h3
                        className="cl-serif"
                        style={{ margin: "0 0 6px 0", fontSize: "20px", fontWeight: 600 }}
                      >
                        {p.name}
                      </h3>
                    </Link>
                    <p
                      style={{
                        margin: "0 0 16px 0",
                        color: "#a79686",
                        fontSize: "13px",
                        lineHeight: 1.55,
                        flex: 1
                      }}
                    >
                      {p.description || "Hương vị trà ủ lạnh nguyên bản hòa quyện cùng sữa thanh mát."}
                    </p>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
                      <span style={{ fontSize: "17px", fontWeight: 700, color: "#e9c69f" }}>
                        {Number(p.price || 0).toLocaleString("vi-VN")}đ
                      </span>
                      <button
                        type="button"
                        className="cl-btn-cream"
                        style={{ padding: "8px 15px", fontSize: "12.5px" }}
                        onClick={() =>
                          addToCart?.({
                            id: p.id,
                            name: p.name,
                            price: Number(p.price || 0),
                            quantity: 1,
                            size: "M",
                            sugarLevel: "70%",
                            iceLevel: "100%",
                            toppings: "",
                            imageUrl: imgSrc
                          })
                        }
                      >
                        + Thêm vào giỏ
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Artisanal Craft Pillars */}
      <section
        className="cl-section"
        style={{
          borderTop: "1px solid rgba(244, 224, 200, 0.08)",
          paddingTop: "48px",
          paddingBottom: "64px"
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "20px"
          }}
        >
          <div style={pillarCard}>
            <div style={pillarNum}>01</div>
            <h3 className="cl-serif" style={pillarTitle}>Trà Tươi Nguyên Bản</h3>
            <p style={pillarText}>
              Ủ mới mỗi ngày từ lá trà Bảo Lộc thượng hạng, giữ trọn hương trà thanh tao và tùy chỉnh mức đường, đá linh hoạt.
            </p>
          </div>

          <div style={pillarCard}>
            <div style={pillarNum}>02</div>
            <h3 className="cl-serif" style={pillarTitle}>Chuẩn Công Thức KDS</h3>
            <p style={pillarText}>
              Mỗi ly trà sữa được đồng bộ định lượng nguyên liệu chính xác từng mililit trực tiếp xuống màn hình bếp tại chi nhánh.
            </p>
          </div>

          <div style={pillarCard}>
            <div style={pillarNum}>03</div>
            <h3 className="cl-serif" style={pillarTitle}>Theo Dõi Minh Bạch</h3>
            <p style={pillarText}>
              Cập nhật trạng thái đơn hàng theo thời gian thực từ tiếp nhận, pha chế đến khi giao tận tay khách hàng.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

const pillarCard = {
  background: "#191512",
  border: "1px solid rgba(244, 224, 200, 0.1)",
  borderRadius: "20px",
  padding: "26px 24px"
};

const pillarNum = {
  fontSize: "12px",
  letterSpacing: "0.18em",
  color: "#d6b38f",
  fontWeight: 700,
  marginBottom: "10px"
};

const pillarTitle = {
  margin: "0 0 10px 0",
  fontSize: "21px",
  fontWeight: 600,
  color: "#faf2e8"
};

const pillarText = {
  margin: 0,
  color: "#a59586",
  fontSize: "13.5px",
  lineHeight: 1.65
};

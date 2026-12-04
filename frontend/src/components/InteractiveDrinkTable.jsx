import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";

const DEFAULT_SHOWCASE_DRINKS = [
  {
    id: 1,
    name: "Trà Sữa Trân Châu Đường Đen",
    categoryName: "Signature Milk Tea",
    description:
      "Cốt hồng trà ủ lạnh đậm vị hòa quyện cùng sữa tươi thanh trùng béo mịn và lớp trân châu nấu đường đen Okinawa dẻo thơm.",
    price: 49000,
    imageUrl: "/images/drink-pearl.jpg",
    notes: ["Hồng trà ủ lạnh", "Sữa tươi thanh trùng", "Trân châu đường đen", "Vị ngọt dịu"],
    pairing: "Kem Cheese Muối Biển & Trân Châu Đen"
  },
  {
    id: 2,
    name: "Trà Sữa Matcha Uji Nhật Bản",
    categoryName: "Artisanal Matcha",
    description:
      "Bột trà xanh Uji thu hoạch vụ xuân đánh mịn bằng chổi chasen, cân bằng vị chát thanh tao với lớp sữa béo mượt êm ái.",
    price: 52000,
    imageUrl: "/images/drink-matcha.jpg",
    notes: ["Matcha Uji cao cấp", "Hương trà xanh thanh", "Sữa tươi ít béo", "Hậu ngọt sâu"],
    pairing: "Đậu Đỏ Ninh Mềm & Pudding Trứng"
  },
  {
    id: 3,
    name: "Trà Đào Cam Sả Thanh Mát",
    categoryName: "Fresh Fruit Tea",
    description:
      "Cốt trà đen Bảo Lộc thơm lừng kết hợp đào ngâm giòn ngọt, lát cam vàng tươi mọng nước và tinh dầu sả tươi thanh khiết.",
    price: 45000,
    imageUrl: "/images/drink-peach.jpg",
    notes: ["Đào miếng giòn", "Cam vàng tươi", "Sả tươi đập dập", "Giải nhiệt 100%"],
    pairing: "Thạch Đào Giòn & Nha Đam Tươi"
  },
  {
    id: 4,
    name: "Trà Sữa Socola Bỉ Đậm Đà",
    categoryName: "Rich Cocoa Series",
    description:
      "Socola đen nguyên chất Bỉ 70% quyện cùng nền trà sữa rang thơm, tạo lớp vệt cacao sánh mịn quyến rũ trong từng ngụm.",
    price: 54000,
    imageUrl: "/images/drink-choco.jpg",
    notes: ["Cacao Bỉ 70%", "Sốt socola sánh", "Béo ngậy cân bằng", "Đá xay mịn"],
    pairing: "Trân Châu Hoàng Kim & Kem Socola"
  },
  {
    id: 5,
    name: "Trà Sữa Ô Long Nướng Hoàng Kim",
    categoryName: "Roasted Oolong",
    description:
      "Lá trà Ô Long nướng than củi thơm khói nhẹ, ủ đúng nhiệt độ 90°C giữ trọn vị trà đậm đà quyện sữa non béo thơm.",
    price: 48000,
    imageUrl: "/images/drink-oolong.jpg",
    notes: ["Ô Long nướng than", "Hương rang ấm", "Sữa non béo nhẹ", "Ít ngọt chuẩn vị"],
    pairing: "Trân Châu Trắng Giòn & Sương Sáo"
  },
  {
    id: 6,
    name: "BoBa Milk Tea Kem Trứng Nướng",
    categoryName: "Chef's Special",
    description:
      "Phiên bản đặc biệt với lớp kem trứng khò lửa caramel vàng óng thơm lừng phủ trên nền trà sữa trân châu truyền thống.",
    price: 56000,
    imageUrl: "/images/boba-cup.jpg",
    notes: ["Kem trứng khò lửa", "Caramel cháy nhẹ", "Trà sữa cổ điển", "Signature BoBa"],
    pairing: "Trân Châu Đường Đen & Pudding Flan"
  }
];

const DRINK_FALLBACKS = [
  "/images/drink-pearl.jpg",
  "/images/drink-matcha.jpg",
  "/images/drink-peach.jpg",
  "/images/drink-choco.jpg",
  "/images/drink-oolong.jpg",
  "/images/boba-cup.jpg"
];

export function resolveClientDrinkImage(name = "", imageUrl = "", idx = 0) {
  if (imageUrl && (imageUrl.startsWith("/images/") || imageUrl.startsWith("http"))) {
    return imageUrl;
  }
  const lower = name.toLowerCase();
  if (lower.includes("matcha") || lower.includes("trà xanh")) return "/images/drink-matcha.jpg";
  if (lower.includes("đào") || lower.includes("cam") || lower.includes("trái cây")) return "/images/drink-peach.jpg";
  if (lower.includes("socola") || lower.includes("cacao") || lower.includes("choco")) return "/images/drink-choco.jpg";
  if (lower.includes("ô long") || lower.includes("oolong")) return "/images/drink-oolong.jpg";
  if (lower.includes("trân châu") || lower.includes("đường đen")) return "/images/drink-pearl.jpg";
  return DRINK_FALLBACKS[idx % DRINK_FALLBACKS.length];
}

function buildDrinkNotes(product) {
  if (Array.isArray(product.notes) && product.notes.length > 0) return product.notes;
  const lower = (product.name || "").toLowerCase();
  if (lower.includes("matcha")) return ["Matcha nguyên chất", "Sữa tươi thanh trùng", "Ít ngọt thanh", "Ủ mới mỗi ngày"];
  if (lower.includes("đào") || lower.includes("trái cây")) return ["Trái cây tươi", "Cốt trà Bảo Lộc", "Thanh mát", "Ít đường"];
  if (lower.includes("ô long") || lower.includes("oolong")) return ["Ô Long rang thơm", "Ủ nóng 90°C", "Sữa non béo dịu", "Hậu ngọt sâu"];
  if (lower.includes("socola") || lower.includes("cacao")) return ["Cacao nguyên chất", "Sốt socola sánh", "Trân châu dẻo", "Đậm vị"];
  return ["Trà ủ tươi mỗi ngày", "Sữa thanh trùng", "Chuẩn công thức KDS", "Tùy chỉnh đường đá"];
}

export default function InteractiveDrinkTable({
  products = [],
  toppings = [],
  onAddToCart
}) {
  const showcaseItems = useMemo(() => {
    if (!products || products.length === 0) return DEFAULT_SHOWCASE_DRINKS;
    const base = products.slice(0, 6).map((p, idx) => ({
      ...p,
      imageUrl: resolveClientDrinkImage(p.name, p.imageUrl, idx),
      categoryName: p.categoryName || "BoBa Signature",
      description:
        p.description ||
        "Hương trà nguyên bản ủ tươi mỗi ngày, cân bằng tinh tế cùng sữa thanh trùng và topping thủ công.",
      notes: buildDrinkNotes(p),
      pairing:
        toppings[idx % Math.max(toppings.length, 1)]?.name ||
        DEFAULT_SHOWCASE_DRINKS[idx % DEFAULT_SHOWCASE_DRINKS.length].pairing
    }));
    // Đảm bảo luôn có ít nhất 4 ly để vòng bàn tròn gỗ xoay đẹp mắt
    if (base.length < 4) {
      const extra = DEFAULT_SHOWCASE_DRINKS.slice(base.length, 6);
      return [...base, ...extra];
    }
    return base;
  }, [products, toppings]);

  const count = showcaseItems.length;
  const stepAngle = 360 / count;

  // rotationDeg: góc xoay hiện tại của mặt bàn gỗ (độ).
  // Vị trí 180deg (bên trái - hướng 9 giờ, sát cột chữ) là vị trí Active!
  const [rotationDeg, setRotationDeg] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);

  // Tùy chọn nhanh trong modal
  const [size, setSize] = useState("M");
  const [sugarLevel, setSugarLevel] = useState("70%");
  const [iceLevel, setIceLevel] = useState("100%");
  const [selectedTopping, setSelectedTopping] = useState("");
  const [quantity, setQuantity] = useState(1);

  const wheelRef = useRef(null);
  const dragStateRef = useRef({
    active: false,
    startPointerAngle: 0,
    startRotation: 0,
    moved: false
  });
  const wheelThrottleRef = useRef(0);

  // Tính index món đang ở vị trí 9 giờ (active)
  const activeIndex = useMemo(() => {
    const raw = Math.round(-rotationDeg / stepAngle);
    return ((raw % count) + count) % count;
  }, [rotationDeg, stepAngle, count]);

  const activeDrink = showcaseItems[activeIndex] || showcaseItems[0];

  const rotateBySteps = (deltaSteps) => {
    setRotationDeg((prev) => {
      const snapped = Math.round(prev / stepAngle) * stepAngle;
      return snapped - deltaSteps * stepAngle;
    });
  };

  const rotateToIndex = (targetIdx) => {
    const currentIdx = activeIndex;
    let diff = targetIdx - currentIdx;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    rotateBySteps(diff);
  };

  // Phím mũi tên trái/phải
  useEffect(() => {
    const onKeyDown = (e) => {
      if (customizeOpen) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        rotateBySteps(1);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        rotateBySteps(-1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [customizeOpen, stepAngle]);

  // Tính góc con trỏ so với tâm bàn gỗ
  const getPointerAngle = (clientX, clientY) => {
    const el = wheelRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const handlePointerDown = (e) => {
    // Bỏ qua nếu bấm trực tiếp nút trên đĩa khi chưa kéo
    dragStateRef.current = {
      active: true,
      startPointerAngle: getPointerAngle(e.clientX, e.clientY),
      startRotation: rotationDeg,
      moved: false
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!dragStateRef.current.active) return;
    const currentAngle = getPointerAngle(e.clientX, e.clientY);
    let delta = currentAngle - dragStateRef.current.startPointerAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    if (Math.abs(delta) > 3) {
      dragStateRef.current.moved = true;
    }
    setRotationDeg(dragStateRef.current.startRotation + delta);
  };

  const handlePointerUp = () => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setIsDragging(false);
    // Snap mượt vào món gần nhất
    setRotationDeg((prev) => Math.round(prev / stepAngle) * stepAngle);
  };

  const handleWheelOnTable = (e) => {
    e.preventDefault();
    const now = Date.now();
    if (now - wheelThrottleRef.current < 320) return;
    wheelThrottleRef.current = now;
    const dir = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (dir > 0) rotateBySteps(1);
    else if (dir < 0) rotateBySteps(-1);
  };

  const handleQuickAdd = () => {
    if (!onAddToCart || !activeDrink) return;
    onAddToCart({
      id: activeDrink.id,
      name: activeDrink.name,
      price: Number(activeDrink.price || 48000),
      quantity: 1,
      size: "M",
      sugarLevel: "70%",
      iceLevel: "100%",
      toppings: "",
      imageUrl: activeDrink.imageUrl
    });
  };

  const handleCustomAdd = (e) => {
    e.preventDefault();
    if (!onAddToCart || !activeDrink) return;
    onAddToCart({
      id: activeDrink.id,
      name: activeDrink.name,
      price: Number(activeDrink.price || 48000) + (size === "L" ? 8000 : 0),
      quantity: Number(quantity),
      size,
      sugarLevel,
      iceLevel,
      toppings: selectedTopping,
      imageUrl: activeDrink.imageUrl
    });
    setCustomizeOpen(false);
    setQuantity(1);
  };

  return (
    <section className="cl-stage" aria-label="Bàn trưng bày thực đơn xoay tương tác BoBa Milk Tea">
      <div className="cl-stage-inner">
        {/* LEFT COLUMN: Editorial Drink Story */}
        <div className="cl-info-col">
          <div className="cl-course-eyebrow">
            <span>
              Món {String(activeIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </span>
            <span className="cl-course-dot" />
            <span>{activeDrink.categoryName}</span>
          </div>

          <div key={activeDrink.id + "-" + activeIndex} className="cl-animated-block">
            <h1 className="cl-hero-title">{activeDrink.name}</h1>

            <p className="cl-hero-desc">{activeDrink.description}</p>

            {/* Flavor / Ingredient Chips */}
            <div className="cl-notes-row">
              {activeDrink.notes.map((note) => (
                <span key={note} className="cl-note-chip">
                  {note}
                </span>
              ))}
            </div>

            {/* Action Buttons + Price */}
            <div className="cl-cta-row">
              <button
                type="button"
                className="cl-btn-ghost"
                onClick={() => setCustomizeOpen(true)}
              >
                ✦ Tùy chỉnh món
              </button>

              <button type="button" className="cl-btn-cream" onClick={handleQuickAdd}>
                Thêm vào giỏ ngay →
              </button>

              <span className="cl-price-tag">
                {Number(activeDrink.price || 0).toLocaleString("vi-VN")}đ / ly
              </span>
            </div>

            {/* Pairing Suggestion */}
            <div className="cl-pairing-box">
              <div className="cl-pairing-label">Gợi ý kết hợp hoàn hảo</div>
              <div className="cl-pairing-val">
                {activeDrink.pairing} ·{" "}
                <Link
                  to={`/products/${activeDrink.id}`}
                  style={{ color: "#e5c099", textDecoration: "none", fontSize: "13px" }}
                >
                  Xem công thức chi tiết →
                </Link>
              </div>
            </div>
          </div>

          {/* Interactive Controls Bar */}
          <div className="cl-controls-bar">
            <div className="cl-hint-pill">
              <span style={{ color: "#e8c39b", fontSize: "15px" }}>↻</span>
              <span>Cuộn hoặc kéo bàn gỗ để xoay chọn món</span>
            </div>

            <div style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
              <button
                type="button"
                className="cl-arrow-btn"
                onClick={() => rotateBySteps(-1)}
                aria-label="Món trước"
                title="Xoay ngược"
              >
                ←
              </button>
              <button
                type="button"
                className="cl-arrow-btn"
                onClick={() => rotateBySteps(1)}
                aria-label="Món tiếp theo"
                title="Xoay tiếp"
              >
                →
              </button>
            </div>

            <div className="cl-dots" aria-label="Chỉ mục món">
              {showcaseItems.map((item, idx) => (
                <button
                  key={item.id + "-" + idx}
                  type="button"
                  onClick={() => rotateToIndex(idx)}
                  className={`cl-dot-btn${idx === activeIndex ? " active" : ""}`}
                  aria-label={`Chọn ${item.name}`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive Rotating Walnut Wooden Table */}
        <div className="cl-table-col">
          <div
            className={`cl-table-stage-wrap${isDragging ? " dragging" : ""}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={handleWheelOnTable}
          >
            <div
              ref={wheelRef}
              className={`cl-wood-wheel${isDragging ? "" : " smooth"}`}
              style={{ transform: `rotate(${rotationDeg}deg)` }}
            >
              <div className="cl-wood-inlay" />

              {/* Center subtle brand engraving */}
              <div
                className="cl-wood-center-medallion"
                style={{ transform: `translate(-50%, -50%) rotate(${-rotationDeg}deg)` }}
              >
                <span className="cl-serif" style={{ fontSize: "14px", fontWeight: 600 }}>
                  BoBa
                </span>
                <span style={{ fontSize: "9px", letterSpacing: "0.18em", textTransform: "uppercase", marginTop: "2px", opacity: 0.8 }}>
                  Milk Tea
                </span>
              </div>

              {/* Dishes arranged along circular radius */}
              {showcaseItems.map((item, idx) => {
                // Đặt món 0 tại góc 180deg (vị trí 9 giờ - phía trái sát cột chữ)
                const itemAngle = 180 + idx * stepAngle;
                const rad = (itemAngle * Math.PI) / 180;
                const radiusPct = 36; // 36% đường kính bàn
                const xPct = Math.cos(rad) * radiusPct;
                const yPct = Math.sin(rad) * radiusPct;
                const isActive = idx === activeIndex;

                return (
                  <div
                    key={item.id + "-" + idx}
                    className="cl-dish-slot"
                    style={{
                      left: `${50 + xPct}%`,
                      top: `${50 + yPct}%`
                    }}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (dragStateRef.current.moved) return;
                        rotateToIndex(idx);
                      }}
                      className={`cl-dish-plate${isActive ? " active" : ""}`}
                      style={{
                        transform: `translate(-50%, -50%) rotate(${-rotationDeg}deg) scale(${
                          isActive ? 1.18 : 0.88
                        })`
                      }}
                      title={`Chọn ${item.name}`}
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="cl-dish-img"
                        draggable={false}
                        onError={(e) => {
                          e.currentTarget.src = "/images/boba-cup.jpg";
                        }}
                      />
                      {isActive && <span className="cl-dish-badge">{item.name}</span>}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Customize Modal */}
      {customizeOpen && (
        <div className="cl-modal-backdrop" onClick={() => setCustomizeOpen(false)}>
          <form
            className="cl-modal-card"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCustomAdd}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "18px" }}>
              <img
                src={activeDrink.imageUrl}
                alt={activeDrink.name}
                style={{
                  width: "68px",
                  height: "68px",
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "2px solid #e6c29c"
                }}
              />
              <div style={{ flex: 1 }}>
                <div className="cl-serif" style={{ fontSize: "21px", fontWeight: 600, color: "#fbf3e9" }}>
                  {activeDrink.name}
                </div>
                <div style={{ fontSize: "14px", color: "#e8c39b", fontWeight: 700, marginTop: "3px" }}>
                  {(Number(activeDrink.price || 0) + (size === "L" ? 8000 : 0)).toLocaleString("vi-VN")}đ
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCustomizeOpen(false)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#bca998",
                  fontSize: "20px",
                  cursor: "pointer"
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ marginBottom: "14px" }}>
              <div style={modalLabel}>Chọn kích cỡ</div>
              <div style={{ display: "flex", gap: "8px" }}>
                {[
                  { val: "M", text: "Size M (Tiêu chuẩn)" },
                  { val: "L", text: "Size L (+8.000đ)" }
                ].map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => setSize(opt.val)}
                    className={`cl-chip-btn${size === opt.val ? " active" : ""}`}
                  >
                    {opt.text}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: "14px" }}>
              <div style={modalLabel}>Mức đường</div>
              <div style={{ display: "flex", gap: "7px", flexWrap: "wrap" }}>
                {["100%", "70%", "50%", "30%", "0%"].map((lv) => (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => setSugarLevel(lv)}
                    className={`cl-chip-btn${sugarLevel === lv ? " active" : ""}`}
                  >
                    {lv}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: "14px" }}>
              <div style={modalLabel}>Mức đá</div>
              <div style={{ display: "flex", gap: "7px", flexWrap: "wrap" }}>
                {["100%", "50%", "0%"].map((lv) => (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => setIceLevel(lv)}
                    className={`cl-chip-btn${iceLevel === lv ? " active" : ""}`}
                  >
                    {lv === "0%" ? "Không đá" : `${lv} đá`}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: "18px" }}>
              <div style={modalLabel}>Topping thêm</div>
              <select
                value={selectedTopping}
                onChange={(e) => setSelectedTopping(e.target.value)}
                className="cl-input"
              >
                <option value="">Không thêm topping</option>
                {toppings.length > 0 ? (
                  toppings.map((t) => (
                    <option key={t.id} value={t.name}>
                      {t.name}
                    </option>
                  ))
                ) : (
                  <>
                    <option value="Trân châu đường đen">Trân châu đường đen</option>
                    <option value="Kem cheese muối biển">Kem cheese muối biển</option>
                    <option value="Pudding trứng">Pudding trứng</option>
                    <option value="Thạch đào giòn">Thạch đào giòn</option>
                  </>
                )}
              </select>
            </div>

            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#120f0d", border: "1px solid rgba(244,224,200,0.16)", borderRadius: "999px", padding: "6px 12px" }}>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  style={qtyMiniBtn}
                >
                  −
                </button>
                <span style={{ minWidth: "20px", textAlign: "center", fontWeight: 700 }}>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  style={qtyMiniBtn}
                >
                  +
                </button>
              </div>

              <button type="submit" className="cl-btn-cream" style={{ flex: 1, justifyContent: "center" }}>
                Thêm {quantity} ly vào giỏ
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}

const modalLabel = {
  fontSize: "12px",
  color: "#b4a292",
  marginBottom: "7px",
  fontWeight: 600,
  textTransform: "uppercase",
  letterSpacing: "0.08em"
};

const qtyMiniBtn = {
  border: "none",
  background: "transparent",
  color: "#f3e4d3",
  fontSize: "16px",
  fontWeight: 700,
  cursor: "pointer",
  padding: "0 4px"
};

import React from "react";

export default function Cart({
  items,
  onRemoveItem,
  onUpdateQuantity,
  onOrder,
  loading,
  embedded = false
}) {
  const totalAmount = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
  const totalCups = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div
      style={{
        background: embedded ? "transparent" : "#1b1714",
        padding: embedded ? "0" : "20px",
        borderRadius: embedded ? "0" : "20px",
        border: embedded ? "none" : "1px solid rgba(244, 224, 200, 0.12)",
        boxShadow: embedded ? "none" : "0 14px 36px rgba(0,0,0,0.4)",
        position: embedded ? "static" : "sticky",
        top: "88px",
        color: "#f6efe6"
      }}
    >
      <h3
        className="cl-serif"
        style={{
          margin: "0 0 14px 0",
          fontSize: "19px",
          fontWeight: 600,
          borderBottom: "1px solid rgba(244, 224, 200, 0.12)",
          paddingBottom: "10px",
          color: "#faf2e8",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}
      >
        <span>Đơn đang chọn</span>
        <span style={{ fontSize: "13px", fontFamily: "inherit", color: "#e5c099", fontWeight: 600 }}>
          {totalCups} ly
        </span>
      </h3>

      {items.length === 0 ? (
        <p style={{ color: "#9c8b7c", textAlign: "center", padding: "24px 0", fontSize: "13.5px" }}>
          Chưa có món nào trong giỏ hàng. Hãy xoay bàn gỗ hoặc chọn từ thực đơn nhé!
        </p>
      ) : (
        <>
          <div style={{ maxHeight: "320px", overflowY: "auto", marginBottom: "14px" }}>
            {items.map((item, index) => (
              <div
                key={index}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: "10px",
                  padding: "11px 0",
                  borderBottom: "1px dashed rgba(244, 224, 200, 0.12)"
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: "13.5px", color: "#faf2e8" }}>
                    {item.name}
                  </div>
                  <div style={{ fontSize: "11.5px", color: "#a59484", marginTop: "2px" }}>
                    Size {item.size} · {item.sugarLevel} đường · {item.iceLevel} đá
                  </div>
                  {item.toppings && (
                    <div style={{ fontSize: "11.5px", color: "#e3bc93", marginTop: "2px" }}>
                      + {item.toppings}
                    </div>
                  )}
                  <div style={{ fontSize: "13px", color: "#f3d4b2", fontWeight: 700, marginTop: "4px" }}>
                    {(Number(item.price) * item.quantity).toLocaleString("vi-VN")}đ
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                  {onUpdateQuantity && (
                    <>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(index, item.quantity - 1)}
                        style={qtyBtn}
                      >
                        −
                      </button>
                      <span style={{ minWidth: "20px", textAlign: "center", fontSize: "13px", fontWeight: 700 }}>
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                        style={qtyBtn}
                      >
                        +
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => onRemoveItem(index)}
                    title="Xóa món"
                    style={{
                      background: "rgba(220, 76, 76, 0.16)",
                      color: "#f29b9b",
                      border: "1px solid rgba(220, 76, 76, 0.3)",
                      borderRadius: "8px",
                      padding: "4px 8px",
                      cursor: "pointer",
                      fontSize: "11.5px",
                      marginLeft: "2px"
                    }}
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              borderTop: "1px solid rgba(244, 224, 200, 0.14)",
              paddingTop: "12px",
              marginBottom: "16px"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "15.5px", fontWeight: 700 }}>
              <span style={{ color: "#cbbba9" }}>Tổng tạm tính</span>
              <span style={{ color: "#f4d7b7" }}>{totalAmount.toLocaleString("vi-VN")}đ</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onOrder}
            disabled={loading}
            className="cl-btn-cream"
            style={{
              width: "100%",
              justifyContent: "center",
              opacity: loading ? 0.65 : 1,
              cursor: loading ? "not-allowed" : "pointer"
            }}
          >
            {loading ? "Đang gửi đơn..." : "Xác nhận đặt hàng →"}
          </button>
        </>
      )}
    </div>
  );
}

const qtyBtn = {
  width: "24px",
  height: "24px",
  border: "1px solid rgba(244, 224, 200, 0.22)",
  background: "rgba(255, 248, 240, 0.05)",
  color: "#f3e4d3",
  borderRadius: "50%",
  cursor: "pointer",
  fontWeight: 700,
  lineHeight: 1
};

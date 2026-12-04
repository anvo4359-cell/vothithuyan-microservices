import React, { useEffect, useState } from "react";
import { kitchenService } from "../../services/kitchenService";
import { parseApiError } from "../../services/errorHelper";

const STATUS_STYLE = {
  RECEIVED: { bg: "#fef3c7", color: "#92400e", border: "#fcd34d", label: "Mới tiếp nhận" },
  PENDING: { bg: "#fef3c7", color: "#92400e", border: "#fcd34d", label: "Chờ pha chế" },
  PREPARING: { bg: "#dbeafe", color: "#1e40af", border: "#93c5fd", label: "Đang pha chế" },
  IN_PROGRESS: { bg: "#dbeafe", color: "#1e40af", border: "#93c5fd", label: "Đang pha chế" },
  READY: { bg: "#dcfce7", color: "#166534", border: "#86efac", label: "Đã pha xong" },
  COMPLETED: { bg: "#f8eee5", color: "#6e4e3d", border: "#e6d2c0", label: "Đã trả món" },
  CANCELLED: { bg: "#fee2e2", color: "#991b1b", border: "#fca5a5", label: "Đã hủy" }
};

export default function KitchenKdsPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const data = await kitchenService.getAll();
      setTickets(Array.isArray(data) ? [...data].reverse() : []);
    } catch (err) {
      setErrorMsg(parseApiError(err, "Không thể kết nối Kitchen Service (Port 8083). Hãy bật kitchen-service!").message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await kitchenService.updateStatus(id, status);
      setSuccessMsg(`Đã chuyển trạng thái phiếu bếp sang ${status}!`);
      await loadTickets();
    } catch (err) {
      setErrorMsg(parseApiError(err, "Lỗi cập nhật trạng thái phiếu bếp!").message);
    }
  };

  const handleDelete = async (ticket) => {
    if (!window.confirm(`Xóa phiếu bếp "${ticket.ticketCode}"?`)) return;
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await kitchenService.remove(ticket.id);
      setSuccessMsg(`Đã xóa phiếu bếp ${ticket.ticketCode}!`);
      await loadTickets();
    } catch (err) {
      setErrorMsg(parseApiError(err, "Không thể xóa phiếu bếp!").message);
    }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h2 style={{ margin: "0 0 4px 0", color: "#3f2417" }}>👨‍🍳 Màn Hình Bếp / Pha Chế Tự Động (KDS)</h2>
          <p style={{ margin: 0, color: "#8c6f5e", fontSize: "14px" }}>
            Tự động nhận phiếu pha chế từ Order Service qua RabbitMQ (<code>kitchen.order.queue</code> · Port 8083)
          </p>
        </div>
        <button onClick={loadTickets} style={{ background: "#7d472c", color: "white", border: "none", padding: "9px 15px", borderRadius: "10px", cursor: "pointer", fontWeight: 600 }}>
          🔄 Làm mới KDS
        </button>
      </div>

      {errorMsg && <div style={errBox}>⚠️ {errorMsg}</div>}
      {successMsg && <div style={okBox}>✅ {successMsg}</div>}

      {loading ? (
        <p style={{ color: "#8c6f5e" }}>Đang tải danh sách phiếu bếp...</p>
      ) : tickets.length === 0 ? (
        <div className="mt-card" style={{ textAlign: "center", color: "#8c6f5e", padding: "36px" }}>
          Hiện chưa có phiếu pha chế nào trong hàng đợi KDS. Hãy đặt một đơn mới ở trang Khách hàng để RabbitMQ đẩy phiếu xuống!
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(330px, 1fr))", gap: "18px" }}>
          {tickets.map((t) => {
            const st = STATUS_STYLE[t.status] || STATUS_STYLE.RECEIVED;
            return (
              <div key={t.id} style={{ background: "white", borderRadius: "16px", border: `2px solid ${st.border}`, overflow: "hidden", boxShadow: "0 4px 14px rgba(125,71,44,0.08)" }}>
                <div style={{ background: st.bg, color: st.color, padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "15px" }}>🎫 {t.ticketCode}</div>
                    <div style={{ fontSize: "12px" }}>Đơn: {t.orderCode} • CN #{t.branchId || 1}</div>
                  </div>
                  <span style={{ fontWeight: 700, fontSize: "11.5px", padding: "4px 10px", background: "white", borderRadius: "999px", whiteSpace: "nowrap" }}>
                    {st.label || t.status}
                  </span>
                </div>

                <div style={{ padding: "14px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "12px", color: "#8c6f5e", marginBottom: "10px" }}>
                    <span>
                      Ưu tiên: <strong>{t.priority || "NORMAL"}</strong> • Barista: <strong>{t.staffName || "Chưa gán"}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDelete(t)}
                      style={{ border: "none", background: "transparent", color: "#c43b3b", cursor: "pointer", fontSize: "12px", fontWeight: 600 }}
                      title="Xóa phiếu"
                    >
                      Xóa
                    </button>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "14px" }}>
                    {(t.items || []).map((item, idx) => (
                      <div key={item.id || idx} style={{ background: "#fdf8f3", padding: "10px", borderRadius: "10px", border: "1px solid #f0e0d2", fontSize: "13px" }}>
                        <div style={{ fontWeight: 700, color: "#3f2417" }}>{item.productName} × {item.quantity}</div>
                        <div style={{ fontSize: "12px", color: "#6e4e3d" }}>
                          Size {item.size} • {item.sugarLevel} đường • {item.iceLevel} đá
                        </div>
                        {item.toppings && <div style={{ fontSize: "12px", color: "#9b5e3f" }}>Topping: {item.toppings}</div>}
                        {item.recipeDetails && (
                          <div style={{ fontSize: "12px", color: "#0369a1", marginTop: "4px", background: "#e0f2fe", padding: "5px 8px", borderRadius: "6px" }}>
                            🧪 Định lượng: {item.recipeDetails}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div style={{ display: "flex", gap: "6px" }}>
                    <button onClick={() => handleUpdateStatus(t.id, "PREPARING")} style={{ ...kdsBtn, background: "#9b5e3f" }}>
                      Bắt đầu pha
                    </button>
                    <button onClick={() => handleUpdateStatus(t.id, "READY")} style={{ ...kdsBtn, background: "#2d8a4e" }}>
                      Pha xong
                    </button>
                    <button onClick={() => handleUpdateStatus(t.id, "COMPLETED")} style={{ ...kdsBtn, background: "#6e4e3d" }}>
                      Trả món
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const errBox = { background: "#fee2e2", color: "#b91c1c", padding: "12px 16px", borderRadius: "10px", marginBottom: "16px", fontSize: "14px" };
const okBox = { background: "#dcfce7", color: "#166534", padding: "12px 16px", borderRadius: "10px", marginBottom: "16px", fontSize: "14px" };
const kdsBtn = { flex: 1, color: "white", border: "none", padding: "8px 8px", borderRadius: "8px", fontSize: "12px", fontWeight: 600, cursor: "pointer" };

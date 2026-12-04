import React, { useEffect, useState } from "react";
import { deliveryService } from "../../services/deliveryService";
import { parseApiError } from "../../services/errorHelper";

const EMPTY_FORM = {
  deliveryCode: "",
  orderCode: "",
  customerName: "",
  customerPhone: "",
  deliveryAddress: "",
  shipperName: "",
  shipperPhone: "",
  shippingFee: "15000"
};

export default function DeliveryManagePage() {
  const [deliveries, setDeliveries] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [selected, setSelected] = useState(null);
  const [locationNote, setLocationNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    loadDeliveries();
  }, []);

  const loadDeliveries = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const data = await deliveryService.getAll();
      setDeliveries(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMsg(parseApiError(err, "Không thể kết nối Delivery Service (Port 8085). Hãy bật delivery-service!").message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await deliveryService.create({
        ...form,
        shippingFee: Number(form.shippingFee) || 0,
        status: "ASSIGNED"
      });
      setForm(EMPTY_FORM);
      setSuccessMsg("Đã tạo đơn vận chuyển & gán shipper!");
      await loadDeliveries();
    } catch (err) {
      setErrorMsg(parseApiError(err, "Không thể tạo đơn vận chuyển!").message);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      const updated = await deliveryService.updateStatus(id, {
        status,
        location: locationNote || "TP.HCM",
        note: `Cập nhật trạng thái: ${status}`
      });
      setSuccessMsg(`Đã cập nhật vận chuyển sang ${status}!`);
      setLocationNote("");
      setSelected(updated);
      await loadDeliveries();
    } catch (err) {
      setErrorMsg(parseApiError(err, "Lỗi cập nhật hành trình giao!").message);
    }
  };

  return (
    <div>
      <h2 style={{ margin: "0 0 6px 0", color: "#3f2417" }}>🚚 Quản Lý & Điều Phối Vận Chuyển</h2>
      <p style={{ margin: "0 0 18px 0", color: "#8c6f5e", fontSize: "14px" }}>
        Phân công shipper giao đơn online và ghi nhận nhật ký hành trình (Delivery Service – Port 8085)
      </p>

      {errorMsg && <div style={errBox}>⚠️ {errorMsg}</div>}
      {successMsg && <div style={okBox}>✅ {successMsg}</div>}

      <div className="mt-two-col">
        <form onSubmit={handleSubmit} className="mt-card">
          <h3 style={{ margin: "0 0 12px 0", fontSize: "16px" }}>➕ Tạo đơn giao hàng</h3>

          <label style={labelStyle}>Mã vận đơn *</label>
          <input value={form.deliveryCode} onChange={(e) => setForm({ ...form, deliveryCode: e.target.value })} placeholder="VD: DEL-2026-002" style={inputStyle} required />

          <label style={labelStyle}>Mã đơn hàng (Order Code) *</label>
          <input value={form.orderCode} onChange={(e) => setForm({ ...form, orderCode: e.target.value })} placeholder="VD: ORD-20261120-001" style={inputStyle} required />

          <label style={labelStyle}>Khách hàng *</label>
          <input value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} placeholder="Họ tên khách" style={inputStyle} required />

          <label style={labelStyle}>SĐT khách *</label>
          <input value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} placeholder="0909123456" style={inputStyle} required />

          <label style={labelStyle}>Địa chỉ giao *</label>
          <input value={form.deliveryAddress} onChange={(e) => setForm({ ...form, deliveryAddress: e.target.value })} placeholder="Địa chỉ nhận hàng" style={inputStyle} required />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
            <div>
              <label style={labelStyle}>Shipper</label>
              <input value={form.shipperName} onChange={(e) => setForm({ ...form, shipperName: e.target.value })} placeholder="Tên shipper" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Phí ship (VNĐ)</label>
              <input type="number" value={form.shippingFee} onChange={(e) => setForm({ ...form, shippingFee: e.target.value })} style={inputStyle} />
            </div>
          </div>

          <button type="submit" style={{ ...btnPrimary, width: "100%" }}>Phân công giao hàng</button>
        </form>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={cardStyle}>
            <h3 style={{ margin: "0 0 12px 0", fontSize: "16px" }}>Danh sách đơn vận chuyển ({deliveries.length})</h3>
            {loading ? (
              <p style={{ color: "#8c6f5e" }}>Đang tải dữ liệu...</p>
            ) : deliveries.length === 0 ? (
              <p style={{ color: "#8c6f5e", textAlign: "center", padding: "24px 0" }}>Chưa có đơn vận chuyển nào.</p>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                <thead>
                  <tr style={{ background: "#fdf8f3", borderBottom: "2px solid #f0e0d2", textAlign: "left" }}>
                    <th style={thStyle}>Vận đơn / Đơn hàng</th>
                    <th style={thStyle}>Khách hàng & Địa chỉ</th>
                    <th style={thStyle}>Shipper</th>
                    <th style={thStyle}>Trạng thái</th>
                    <th style={{ ...thStyle, textAlign: "right" }}>Hành trình</th>
                  </tr>
                </thead>
                <tbody>
                  {deliveries.map((d) => (
                    <tr key={d.id} style={{ borderBottom: "1px solid #f8eee5" }}>
                      <td style={tdStyle}>
                        <div style={{ fontWeight: 700, color: "#0369a1" }}>{d.deliveryCode}</div>
                        <div style={{ fontSize: "12px", color: "#8c6f5e" }}>{d.orderCode}</div>
                      </td>
                      <td style={tdStyle}>
                        <div style={{ fontWeight: 600 }}>{d.customerName} ({d.customerPhone})</div>
                        <div style={{ fontSize: "12px", color: "#8c6f5e" }}>{d.deliveryAddress}</div>
                      </td>
                      <td style={tdStyle}>{d.shipperName || "Chưa gán"}</td>
                      <td style={tdStyle}><strong>{d.status}</strong></td>
                      <td style={{ ...tdStyle, textAlign: "right" }}>
                        <button onClick={() => setSelected(d)} style={btnEdit}>Tracking</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {selected && (
            <div style={cardStyle}>
              <h4 style={{ margin: "0 0 10px 0", color: "#0369a1" }}>📍 Nhật ký hành trình – {selected.deliveryCode}</h4>
              <div style={{ display: "flex", gap: "8px", marginBottom: "12px", flexWrap: "wrap" }}>
                <input
                  value={locationNote}
                  onChange={(e) => setLocationNote(e.target.value)}
                  placeholder="Vị trí hiện tại (VD: Ngã tư Nguyễn Trãi...)"
                  style={{ flex: 1, padding: "7px 10px", borderRadius: "6px", border: "1px solid #e6d2c0", fontSize: "13px" }}
                />
                <button onClick={() => handleStatusUpdate(selected.id, "PICKED_UP")} style={{ ...btnEdit, background: "#0369a1" }}>Đã lấy hàng</button>
                <button onClick={() => handleStatusUpdate(selected.id, "IN_TRANSIT")} style={{ ...btnEdit, background: "#9b5e3f" }}>Đang giao</button>
                <button onClick={() => handleStatusUpdate(selected.id, "DELIVERED")} style={{ ...btnEdit, background: "#16a34a" }}>Giao xong</button>
              </div>
              <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "13px", color: "#5c3c2b", lineHeight: 1.7 }}>
                {(selected.trackingLogs || []).map((log, i) => (
                  <li key={log.id || i}>
                    <strong>{log.status}</strong> – {log.location || "—"} ({log.note || ""})
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const cardStyle = { background: "rgba(255,255,255,0.94)", padding: "18px", borderRadius: "18px", boxShadow: "0 6px 20px rgba(124,58,237,0.06)", border: "1px solid #f7ece2", overflowX: "auto" };
const errBox = { background: "#fff1f2", color: "#be123c", padding: "12px 16px", borderRadius: "12px", marginBottom: "16px", fontSize: "14px", border: "1px solid #fecdd3" };
const okBox = { background: "#dcfce7", color: "#166534", padding: "12px 16px", borderRadius: "12px", marginBottom: "16px", fontSize: "14px" };
const labelStyle = { display: "block", fontSize: "12px", fontWeight: 600, color: "#5b3724", marginBottom: "3px" };
const inputStyle = { width: "100%", padding: "8px 10px", marginBottom: "10px", borderRadius: "10px", border: "1px solid #ebd8c8", fontSize: "13px" };
const btnPrimary = { background: "linear-gradient(90deg, #9b5e3f, #c07a54)", color: "white", border: "none", padding: "9px 14px", borderRadius: "10px", fontWeight: 700, cursor: "pointer" };
const btnEdit = { background: "#2563eb", color: "white", border: "none", padding: "5px 9px", borderRadius: "5px", cursor: "pointer", fontSize: "12px" };
const thStyle = { padding: "9px 10px", color: "#6e4e3d", fontWeight: 600 };
const tdStyle = { padding: "9px 10px", color: "#7d472c" };

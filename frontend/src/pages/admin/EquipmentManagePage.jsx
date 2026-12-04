import React, { useEffect, useState } from "react";
import { branchService, equipmentService } from "../../services/branchService";
import { parseApiError } from "../../services/errorHelper";

const EMPTY_FORM = {
  equipmentCode: "",
  name: "",
  type: "Máy pha trà",
  branchId: "",
  status: "OPERATIONAL"
};

export default function EquipmentManagePage() {
  const [equipments, setEquipments] = useState([]);
  const [branches, setBranches] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const [eqs, brs] = await Promise.all([
        equipmentService.getAll(),
        branchService.getAll().catch(() => [])
      ]);
      setEquipments(Array.isArray(eqs) ? eqs : []);
      setBranches(Array.isArray(brs) ? brs : []);
    } catch (err) {
      setErrorMsg(parseApiError(err, "Không thể kết nối Branch/Equipment Service (Port 8086)!").message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await equipmentService.create({
        equipmentCode: form.equipmentCode,
        name: form.name,
        type: form.type,
        status: form.status,
        branch: form.branchId ? { id: Number(form.branchId) } : null
      });
      setForm(EMPTY_FORM);
      setSuccessMsg("Đã thêm trang thiết bị mới!");
      await loadData();
    } catch (err) {
      setErrorMsg(parseApiError(err, "Không thể lưu thiết bị!").message);
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await equipmentService.updateStatus(id, status);
      setSuccessMsg("Đã cập nhật trạng thái thiết bị!");
      await loadData();
    } catch (err) {
      setErrorMsg(parseApiError(err, "Lỗi cập nhật trạng thái!").message);
    }
  };

  const handleMaintenance = async (id, name) => {
    try {
      await equipmentService.recordMaintenance(id, {});
      setSuccessMsg(`Đã ghi nhận hoàn tất bảo trì cho "${name}" (hẹn bảo trì kế tiếp +3 tháng)!`);
      await loadData();
    } catch (err) {
      setErrorMsg(parseApiError(err, "Lỗi ghi nhận bảo trì!").message);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Xóa thiết bị "${name}"?`)) return;
    try {
      await equipmentService.remove(id);
      setSuccessMsg("Đã xóa thiết bị!");
      await loadData();
    } catch (err) {
      setErrorMsg(parseApiError(err, "Lỗi xóa thiết bị!").message);
    }
  };

  return (
    <div>
      <h2 style={{ margin: "0 0 6px 0", color: "#3f2417" }}>🛠️ Quản Lý Trang Thiết Bị & Bảo Trì</h2>
      <p style={{ margin: "0 0 18px 0", color: "#8c6f5e", fontSize: "14px" }}>
        Theo dõi máy pha trà, máy dập nắp, máy làm đá, tủ đông và lịch bảo dưỡng theo từng chi nhánh (Port 8086)
      </p>

      {errorMsg && <div style={errBox}>⚠️ {errorMsg}</div>}
      {successMsg && <div style={okBox}>✅ {successMsg}</div>}

      <div className="mt-two-col">
        <form onSubmit={handleSubmit} className="mt-card">
          <h3 style={{ margin: "0 0 12px 0", fontSize: "16px" }}>➕ Thêm trang thiết bị</h3>

          <label style={labelStyle}>Mã thiết bị *</label>
          <input value={form.equipmentCode} onChange={(e) => setForm({ ...form, equipmentCode: e.target.value })} placeholder="VD: EQ-DN-01" style={inputStyle} required />

          <label style={labelStyle}>Tên thiết bị *</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="VD: Máy dập nắp tự động Fest" style={inputStyle} required />

          <label style={labelStyle}>Loại thiết bị</label>
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} style={inputStyle}>
            <option value="Máy pha trà">Máy pha trà</option>
            <option value="Máy dập nắp">Máy dập nắp</option>
            <option value="Máy làm đá">Máy làm đá</option>
            <option value="Tủ đông / Tủ mát">Tủ đông / Tủ mát</option>
            <option value="Nồi nấu trân châu">Nồi nấu trân châu</option>
          </select>

          <label style={labelStyle}>Thuộc chi nhánh *</label>
          <select value={form.branchId} onChange={(e) => setForm({ ...form, branchId: e.target.value })} style={inputStyle} required>
            <option value="">-- Chọn chi nhánh --</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>

          <button type="submit" disabled={saving} style={{ ...btnPrimary, width: "100%", marginTop: "4px" }}>
            {saving ? "Đang lưu..." : "Thêm thiết bị"}
          </button>
        </form>

        <div style={cardStyle}>
          <h3 style={{ margin: "0 0 12px 0", fontSize: "16px" }}>Danh mục thiết bị ({equipments.length})</h3>
          {loading ? (
            <p style={{ color: "#8c6f5e" }}>Đang tải danh sách thiết bị...</p>
          ) : equipments.length === 0 ? (
            <p style={{ color: "#8c6f5e", textAlign: "center", padding: "24px 0" }}>Chưa có thiết bị nào.</p>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
              <thead>
                <tr style={{ background: "#fdf8f3", borderBottom: "2px solid #f0e0d2", textAlign: "left" }}>
                  <th style={thStyle}>Mã / Tên thiết bị</th>
                  <th style={thStyle}>Loại</th>
                  <th style={thStyle}>Bảo trì gần nhất / Kế tiếp</th>
                  <th style={thStyle}>Trạng thái</th>
                  <th style={{ ...thStyle, textAlign: "right" }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {equipments.map((eq) => (
                  <tr key={eq.id} style={{ borderBottom: "1px solid #f8eee5" }}>
                    <td style={tdStyle}>
                      <div style={{ fontWeight: 700, color: "#3f2417" }}>{eq.name}</div>
                      <div style={{ fontSize: "12px", color: "#8c6f5e" }}>{eq.equipmentCode}</div>
                    </td>
                    <td style={tdStyle}>{eq.type || "—"}</td>
                    <td style={tdStyle}>
                      <div style={{ fontSize: "12px" }}>Gần nhất: {eq.lastMaintenance || "Chưa có"}</div>
                      <div style={{ fontSize: "12px", color: "#b45309" }}>Kế tiếp: {eq.nextMaintenance || "—"}</div>
                    </td>
                    <td style={tdStyle}>
                      <select
                        value={eq.status || "OPERATIONAL"}
                        onChange={(e) => handleStatusChange(eq.id, e.target.value)}
                        style={{ padding: "4px 6px", borderRadius: "5px", border: "1px solid #e6d2c0", fontSize: "12px", fontWeight: 600 }}
                      >
                        <option value="OPERATIONAL">OPERATIONAL</option>
                        <option value="MAINTENANCE">MAINTENANCE</option>
                        <option value="BROKEN">BROKEN</option>
                      </select>
                    </td>
                    <td style={{ ...tdStyle, textAlign: "right", whiteSpace: "nowrap" }}>
                      <button onClick={() => handleMaintenance(eq.id, eq.name)} style={btnMaint}>🔧 Bảo trì</button>
                      <button onClick={() => handleDelete(eq.id, eq.name)} style={btnDelete}>Xóa</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
const btnMaint = { background: "#0369a1", color: "white", border: "none", padding: "5px 8px", borderRadius: "5px", cursor: "pointer", marginRight: "5px", fontSize: "12px" };
const btnDelete = { background: "#dc2626", color: "white", border: "none", padding: "5px 8px", borderRadius: "5px", cursor: "pointer", fontSize: "12px" };
const thStyle = { padding: "9px 10px", color: "#6e4e3d", fontWeight: 600 };
const tdStyle = { padding: "9px 10px", color: "#7d472c" };

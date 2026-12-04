import React, { useEffect, useState } from "react";
import { branchService } from "../../services/branchService";
import { parseApiError } from "../../services/errorHelper";

const EMPTY_FORM = {
  branchCode: "",
  name: "",
  address: "",
  phone: "",
  managerName: "",
  status: "ACTIVE"
};

export default function BranchManagePage() {
  const [branches, setBranches] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    loadBranches();
  }, []);

  const loadBranches = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const data = await branchService.getAll();
      setBranches(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMsg(parseApiError(err, "Không thể kết nối Branch Service (Port 8086). Hãy bật branch-service!").message);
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
      if (editingId) {
        await branchService.update(editingId, form);
        setSuccessMsg("Cập nhật chi nhánh thành công!");
      } else {
        await branchService.create(form);
        setSuccessMsg("Thêm chi nhánh mới thành công!");
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadBranches();
    } catch (err) {
      setErrorMsg(parseApiError(err, "Không thể lưu chi nhánh!").message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (b) => {
    setEditingId(b.id);
    setForm({
      branchCode: b.branchCode || "",
      name: b.name || "",
      address: b.address || "",
      phone: b.phone || "",
      managerName: b.managerName || "",
      status: b.status || "ACTIVE"
    });
    setErrorMsg("");
    setSuccessMsg("");
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Xóa chi nhánh "${name}"?`)) return;
    try {
      await branchService.remove(id);
      setSuccessMsg("Đã xóa chi nhánh!");
      await loadBranches();
    } catch (err) {
      setErrorMsg(parseApiError(err, "Không thể xóa chi nhánh!").message);
    }
  };

  return (
    <div>
      <h2 style={{ margin: "0 0 6px 0", color: "#3f2417" }}>🏪 Quản Lý Chuỗi & Chi Nhánh</h2>
      <p style={{ margin: "0 0 18px 0", color: "#8c6f5e", fontSize: "14px" }}>
        Quản lý danh sách cửa hàng, địa chỉ, quản lý phụ trách (Branch Service – Port 8086)
      </p>

      {errorMsg && <div style={errBox}>⚠️ {errorMsg}</div>}
      {successMsg && <div style={okBox}>✅ {successMsg}</div>}

      <div className="mt-two-col">
        <form onSubmit={handleSubmit} className="mt-card">
          <h3 style={{ margin: "0 0 12px 0", fontSize: "16px" }}>
            {editingId ? `✏️ Sửa chi nhánh #${editingId}` : "➕ Thêm chi nhánh mới"}
          </h3>

          <label style={labelStyle}>Mã chi nhánh *</label>
          <input value={form.branchCode} onChange={(e) => setForm({ ...form, branchCode: e.target.value })} placeholder="VD: CN-Q1" style={inputStyle} required />

          <label style={labelStyle}>Tên chi nhánh *</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="VD: BOBA Milk Tea Quận 1" style={inputStyle} required />

          <label style={labelStyle}>Địa chỉ *</label>
          <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="45 Lê Lợi, Q.1, TP.HCM" style={inputStyle} required />

          <label style={labelStyle}>Số điện thoại</label>
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="02838123456" style={inputStyle} />

          <label style={labelStyle}>Quản lý chi nhánh</label>
          <input value={form.managerName} onChange={(e) => setForm({ ...form, managerName: e.target.value })} placeholder="Nguyễn Minh Tuấn" style={inputStyle} />

          <label style={labelStyle}>Trạng thái</label>
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} style={inputStyle}>
            <option value="ACTIVE">ACTIVE (Đang hoạt động)</option>
            <option value="MAINTENANCE">MAINTENANCE (Bảo trì)</option>
            <option value="CLOSED">CLOSED (Ngưng hoạt động)</option>
          </select>

          <div style={{ display: "flex", gap: "8px", marginTop: "6px" }}>
            <button type="submit" disabled={saving} style={{ ...btnPrimary, flex: 1 }}>
              {saving ? "Đang lưu..." : editingId ? "Cập nhật" : "Thêm chi nhánh"}
            </button>
            {editingId && (
              <button type="button" onClick={() => { setEditingId(null); setForm(EMPTY_FORM); }} style={btnSecondary}>Hủy</button>
            )}
          </div>
        </form>

        <div style={cardStyle}>
          <h3 style={{ margin: "0 0 12px 0", fontSize: "16px" }}>Danh sách chi nhánh ({branches.length})</h3>
          {loading ? (
            <p style={{ color: "#8c6f5e" }}>Đang tải dữ liệu...</p>
          ) : branches.length === 0 ? (
            <p style={{ color: "#8c6f5e", textAlign: "center", padding: "24px 0" }}>Chưa có dữ liệu chi nhánh.</p>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
              <thead>
                <tr style={{ background: "#fdf8f3", borderBottom: "2px solid #f0e0d2", textAlign: "left" }}>
                  <th style={thStyle}>Mã CN</th>
                  <th style={thStyle}>Tên & Địa chỉ</th>
                  <th style={thStyle}>Quản lý / SĐT</th>
                  <th style={thStyle}>Trạng thái</th>
                  <th style={{ ...thStyle, textAlign: "right" }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {branches.map((b) => (
                  <tr key={b.id} style={{ borderBottom: "1px solid #f8eee5" }}>
                    <td style={{ ...tdStyle, fontWeight: 700, color: "#b45309" }}>{b.branchCode}</td>
                    <td style={tdStyle}>
                      <div style={{ fontWeight: 600 }}>{b.name}</div>
                      <div style={{ fontSize: "12px", color: "#8c6f5e" }}>{b.address}</div>
                    </td>
                    <td style={tdStyle}>
                      <div>{b.managerName || "—"}</div>
                      <div style={{ fontSize: "12px", color: "#8c6f5e" }}>{b.phone || ""}</div>
                    </td>
                    <td style={tdStyle}>
                      <span style={{
                        padding: "3px 8px", borderRadius: "10px", fontSize: "11px", fontWeight: 600,
                        background: b.status === "ACTIVE" ? "#dcfce7" : "#fef3c7",
                        color: b.status === "ACTIVE" ? "#166534" : "#92400e"
                      }}>{b.status}</span>
                    </td>
                    <td style={{ ...tdStyle, textAlign: "right", whiteSpace: "nowrap" }}>
                      <button onClick={() => handleEdit(b)} style={btnEdit}>Sửa</button>
                      <button onClick={() => handleDelete(b.id, b.name)} style={btnDelete}>Xóa</button>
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
const btnSecondary = { background: "#f0e0d2", color: "#5c3c2b", border: "none", padding: "9px 12px", borderRadius: "6px", fontWeight: 600, cursor: "pointer" };
const btnEdit = { background: "#2563eb", color: "white", border: "none", padding: "5px 9px", borderRadius: "5px", cursor: "pointer", marginRight: "5px", fontSize: "12px" };
const btnDelete = { background: "#dc2626", color: "white", border: "none", padding: "5px 9px", borderRadius: "5px", cursor: "pointer", fontSize: "12px" };
const thStyle = { padding: "9px 10px", color: "#6e4e3d", fontWeight: 600 };
const tdStyle = { padding: "9px 10px", color: "#7d472c" };

import React, { useEffect, useState } from "react";
import { toppingService } from "../../services/toppingService";
import { parseApiError } from "../../services/errorHelper";

const EMPTY_FORM = { name: "", price: "", inStock: true };

export default function ToppingManagePage() {
  const [toppings, setToppings] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    loadToppings();
  }, []);

  const loadToppings = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const data = await toppingService.getAll();
      setToppings(data);
    } catch (err) {
      setErrorMsg(parseApiError(err, "Không thể tải danh sách topping!").message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    setFieldErrors({});
    setSuccessMsg("");

    try {
      const payload = {
        name: form.name,
        price: form.price === "" ? null : Number(form.price),
        inStock: form.inStock
      };
      if (editingId) {
        await toppingService.update(editingId, payload);
        setSuccessMsg("Cập nhật topping thành công!");
      } else {
        await toppingService.create(payload);
        setSuccessMsg("Thêm topping mới thành công!");
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadToppings();
    } catch (err) {
      const parsed = parseApiError(err, "Không thể lưu topping!");
      setErrorMsg(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (t) => {
    setEditingId(t.id);
    setForm({ name: t.name || "", price: t.price ?? "", inStock: t.inStock ?? true });
    setErrorMsg("");
    setFieldErrors({});
    setSuccessMsg("");
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Xóa topping "${name}"?`)) return;
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await toppingService.remove(id);
      setSuccessMsg("Đã xóa topping thành công!");
      if (editingId === id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      await loadToppings();
    } catch (err) {
      setErrorMsg(parseApiError(err, "Không thể xóa topping!").message);
    }
  };

  return (
    <div>
      <h2 style={{ margin: "0 0 6px 0", color: "#3f2417" }}>🍡 Quản Lý Topping Trà Sữa</h2>
      <p style={{ margin: "0 0 20px 0", color: "#8c6f5e", fontSize: "14px" }}>
        Quản lý danh sách topping, giá thêm và tình trạng còn/hết hàng
      </p>

      {errorMsg && (
        <div style={{ background: "#fee2e2", color: "#b91c1c", padding: "12px 16px", borderRadius: "8px", marginBottom: "16px" }}>
          ⚠️ {errorMsg}
        </div>
      )}
      {successMsg && (
        <div style={{ background: "#dcfce7", color: "#166534", padding: "12px 16px", borderRadius: "8px", marginBottom: "16px" }}>
          ✅ {successMsg}
        </div>
      )}

      <div className="mt-two-col">
        <form onSubmit={handleSubmit} className="mt-card">
          <h3 style={{ margin: "0 0 14px 0", fontSize: "16px", color: "#7d472c" }}>
            {editingId ? `✏️ Sửa topping #${editingId}` : "➕ Thêm topping mới"}
          </h3>

          <div style={{ marginBottom: "12px" }}>
            <label style={labelStyle}>Tên topping *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="VD: Trân châu hoàng kim"
              style={inputStyle}
            />
            {fieldErrors.name && <div style={fieldErrStyle}>{fieldErrors.name}</div>}
          </div>

          <div style={{ marginBottom: "12px" }}>
            <label style={labelStyle}>Giá thêm (VNĐ) *</label>
            <input
              type="number"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              placeholder="VD: 8000"
              style={inputStyle}
            />
            {fieldErrors.price && <div style={fieldErrStyle}>{fieldErrors.price}</div>}
          </div>

          <div style={{ marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
            <input
              id="top-stock"
              type="checkbox"
              checked={form.inStock}
              onChange={(e) => setForm({ ...form, inStock: e.target.checked })}
            />
            <label htmlFor="top-stock" style={{ fontSize: "14px", color: "#5c3c2b" }}>Còn hàng (cho phép khách chọn)</label>
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            <button type="submit" disabled={saving} style={{ ...btnPrimary, flex: 1 }}>
              {saving ? "Đang lưu..." : editingId ? "Cập nhật" : "Thêm mới"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => { setEditingId(null); setForm(EMPTY_FORM); setFieldErrors({}); setErrorMsg(""); }}
                style={btnSecondary}
              >
                Hủy
              </button>
            )}
          </div>
        </form>

        <div style={cardStyle}>
          <h3 style={{ margin: "0 0 14px 0", fontSize: "16px", color: "#7d472c" }}>
            Danh sách Topping ({toppings.length})
          </h3>
          {loading ? (
            <p style={{ color: "#8c6f5e" }}>Đang tải dữ liệu...</p>
          ) : toppings.length === 0 ? (
            <p style={{ color: "#8c6f5e", textAlign: "center", padding: "24px 0" }}>Chưa có topping nào.</p>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
              <thead>
                <tr style={{ background: "#fdf8f3", borderBottom: "2px solid #f0e0d2", textAlign: "left" }}>
                  <th style={thStyle}>ID</th>
                  <th style={thStyle}>Tên Topping</th>
                  <th style={thStyle}>Giá thêm</th>
                  <th style={thStyle}>Kho hàng</th>
                  <th style={{ ...thStyle, textAlign: "right" }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {toppings.map((t) => (
                  <tr key={t.id} style={{ borderBottom: "1px solid #f8eee5" }}>
                    <td style={tdStyle}>#{t.id}</td>
                    <td style={{ ...tdStyle, fontWeight: 600 }}>{t.name}</td>
                    <td style={{ ...tdStyle, fontWeight: 700, color: "#b45309" }}>
                      +{Number(t.price || 0).toLocaleString("vi-VN")} đ
                    </td>
                    <td style={tdStyle}>
                      <span style={{
                        padding: "3px 10px",
                        borderRadius: "12px",
                        fontSize: "12px",
                        fontWeight: 600,
                        background: t.inStock ? "#dcfce7" : "#fee2e2",
                        color: t.inStock ? "#166534" : "#991b1b"
                      }}>
                        {t.inStock ? "Còn hàng" : "Hết hàng"}
                      </span>
                    </td>
                    <td style={{ ...tdStyle, textAlign: "right", whiteSpace: "nowrap" }}>
                      <button onClick={() => handleEdit(t)} style={btnEdit}>Sửa</button>
                      <button onClick={() => handleDelete(t.id, t.name)} style={btnDelete}>Xóa</button>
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

const cardStyle = { background: "rgba(255,255,255,0.94)", padding: "20px", borderRadius: "18px", boxShadow: "0 6px 20px rgba(124,58,237,0.06)", border: "1px solid #f7ece2", overflowX: "auto" };
const labelStyle = { display: "block", fontSize: "13px", fontWeight: 600, color: "#5b3724", marginBottom: "4px" };
const inputStyle = { width: "100%", padding: "9px 10px", borderRadius: "10px", border: "1px solid #ebd8c8", fontSize: "14px", boxSizing: "border-box" };
const fieldErrStyle = { color: "#e11d48", fontSize: "12px", marginTop: "4px" };
const btnPrimary = { background: "linear-gradient(90deg, #9b5e3f, #c07a54)", color: "white", border: "none", padding: "10px 16px", borderRadius: "10px", fontWeight: 700, cursor: "pointer" };
const btnSecondary = { background: "#f0e0d2", color: "#5c3c2b", border: "none", padding: "10px 14px", borderRadius: "6px", fontWeight: 600, cursor: "pointer" };
const btnEdit = { background: "#2563eb", color: "white", border: "none", padding: "5px 10px", borderRadius: "5px", cursor: "pointer", marginRight: "6px", fontSize: "12px" };
const btnDelete = { background: "#dc2626", color: "white", border: "none", padding: "5px 10px", borderRadius: "5px", cursor: "pointer", fontSize: "12px" };
const thStyle = { padding: "10px 12px", color: "#6e4e3d", fontWeight: 600 };
const tdStyle = { padding: "10px 12px", color: "#7d472c" };

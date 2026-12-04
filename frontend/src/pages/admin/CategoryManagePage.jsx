import React, { useEffect, useState } from "react";
import { categoryService } from "../../services/categoryService";
import { parseApiError } from "../../services/errorHelper";

const EMPTY_FORM = { name: "", description: "", active: true };

export default function CategoryManagePage() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const data = await categoryService.getAll();
      setCategories(data);
    } catch (err) {
      setErrorMsg(parseApiError(err, "Không thể tải danh sách danh mục!").message);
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
        description: form.description,
        active: form.active
      };
      if (editingId) {
        await categoryService.update(editingId, payload);
        setSuccessMsg("Cập nhật danh mục thành công!");
      } else {
        await categoryService.create(payload);
        setSuccessMsg("Thêm danh mục mới thành công!");
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadCategories();
    } catch (err) {
      const parsed = parseApiError(err, "Không thể lưu danh mục!");
      setErrorMsg(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (cat) => {
    setEditingId(cat.id);
    setForm({
      name: cat.name || "",
      description: cat.description || "",
      active: cat.active ?? true
    });
    setErrorMsg("");
    setFieldErrors({});
    setSuccessMsg("");
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Bạn có chắc muốn xóa danh mục "${name}"?`)) return;
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await categoryService.remove(id);
      setSuccessMsg("Đã xóa danh mục thành công!");
      if (editingId === id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      await loadCategories();
    } catch (err) {
      setErrorMsg(parseApiError(err, "Không thể xóa danh mục!").message);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFieldErrors({});
    setErrorMsg("");
  };

  return (
    <div>
      <h2 style={{ margin: "0 0 6px 0", color: "#3f2417" }}>📂 Quản Lý Danh Mục Món</h2>
      <p style={{ margin: "0 0 20px 0", color: "#8c6f5e", fontSize: "14px" }}>
        Thêm, sửa, xóa các nhóm thực đơn trà sữa (Menu Service – MySQL)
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
        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-card">
          <h3 style={{ margin: "0 0 14px 0", fontSize: "16px", color: "#7d472c" }}>
            {editingId ? `✏️ Sửa danh mục #${editingId}` : "➕ Thêm danh mục mới"}
          </h3>

          <div style={{ marginBottom: "12px" }}>
            <label style={labelStyle}>Tên danh mục *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="VD: Trà Sữa Truyền Thống"
              style={inputStyle}
            />
            {fieldErrors.name && <div style={fieldErrStyle}>{fieldErrors.name}</div>}
          </div>

          <div style={{ marginBottom: "12px" }}>
            <label style={labelStyle}>Mô tả</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Mô tả ngắn cho nhóm đồ uống..."
              style={{ ...inputStyle, resize: "vertical" }}
            />
            {fieldErrors.description && <div style={fieldErrStyle}>{fieldErrors.description}</div>}
          </div>

          <div style={{ marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
            <input
              id="cat-active"
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
            />
            <label htmlFor="cat-active" style={{ fontSize: "14px", color: "#5c3c2b" }}>Đang hoạt động (hiển thị)</label>
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            <button type="submit" disabled={saving} style={{ ...btnPrimary, flex: 1 }}>
              {saving ? "Đang lưu..." : editingId ? "Cập nhật" : "Thêm mới"}
            </button>
            {editingId && (
              <button type="button" onClick={handleCancel} style={btnSecondary}>
                Hủy
              </button>
            )}
          </div>
        </form>

        {/* Table */}
        <div style={cardStyle}>
          <h3 style={{ margin: "0 0 14px 0", fontSize: "16px", color: "#7d472c" }}>
            Danh sách danh mục ({categories.length})
          </h3>
          {loading ? (
            <p style={{ color: "#8c6f5e" }}>Đang tải dữ liệu...</p>
          ) : categories.length === 0 ? (
            <p style={{ color: "#8c6f5e", textAlign: "center", padding: "24px 0" }}>Chưa có danh mục nào.</p>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
              <thead>
                <tr style={{ background: "#fdf8f3", borderBottom: "2px solid #f0e0d2", textAlign: "left" }}>
                  <th style={thStyle}>ID</th>
                  <th style={thStyle}>Tên danh mục</th>
                  <th style={thStyle}>Mô tả</th>
                  <th style={thStyle}>Trạng thái</th>
                  <th style={{ ...thStyle, textAlign: "right" }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat.id} style={{ borderBottom: "1px solid #f8eee5" }}>
                    <td style={tdStyle}>#{cat.id}</td>
                    <td style={{ ...tdStyle, fontWeight: 600 }}>{cat.name}</td>
                    <td style={{ ...tdStyle, color: "#8c6f5e" }}>{cat.description || "—"}</td>
                    <td style={tdStyle}>
                      <span style={{
                        padding: "3px 10px",
                        borderRadius: "12px",
                        fontSize: "12px",
                        fontWeight: 600,
                        background: cat.active !== false ? "#dcfce7" : "#f8eee5",
                        color: cat.active !== false ? "#166534" : "#8c6f5e"
                      }}>
                        {cat.active !== false ? "Hiển thị" : "Tạm ẩn"}
                      </span>
                    </td>
                    <td style={{ ...tdStyle, textAlign: "right", whiteSpace: "nowrap" }}>
                      <button onClick={() => handleEdit(cat)} style={btnEdit}>Sửa</button>
                      <button onClick={() => handleDelete(cat.id, cat.name)} style={btnDelete}>Xóa</button>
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

const cardStyle = { background: "rgba(255,255,255,0.94)", padding: "20px", borderRadius: "18px", boxShadow: "0 6px 20px rgba(124,58,237,0.06)", border: "1px solid #f7ece2" };
const labelStyle = { display: "block", fontSize: "13px", fontWeight: 600, color: "#5b3724", marginBottom: "4px" };
const inputStyle = { width: "100%", padding: "9px 10px", borderRadius: "10px", border: "1px solid #ebd8c8", fontSize: "14px", boxSizing: "border-box" };
const fieldErrStyle = { color: "#e11d48", fontSize: "12px", marginTop: "4px" };
const btnPrimary = { background: "linear-gradient(90deg, #9b5e3f, #c07a54)", color: "white", border: "none", padding: "10px 16px", borderRadius: "10px", fontWeight: 700, cursor: "pointer" };
const btnSecondary = { background: "#f0e0d2", color: "#5c3c2b", border: "none", padding: "10px 14px", borderRadius: "6px", fontWeight: 600, cursor: "pointer" };
const btnEdit = { background: "#2563eb", color: "white", border: "none", padding: "5px 10px", borderRadius: "5px", cursor: "pointer", marginRight: "6px", fontSize: "12px" };
const btnDelete = { background: "#dc2626", color: "white", border: "none", padding: "5px 10px", borderRadius: "5px", cursor: "pointer", fontSize: "12px" };
const thStyle = { padding: "10px 12px", color: "#6e4e3d", fontWeight: 600 };
const tdStyle = { padding: "10px 12px", color: "#7d472c" };

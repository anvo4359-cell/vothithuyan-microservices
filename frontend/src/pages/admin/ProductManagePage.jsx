import React, { useEffect, useState } from "react";
import { productService } from "../../services/productService";
import { categoryService } from "../../services/categoryService";
import { parseApiError } from "../../services/errorHelper";

const EMPTY_FORM = {
  name: "",
  description: "",
  price: "",
  imageUrl: "",
  categoryId: "",
  active: true
};

export default function ProductManagePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [filterCategory, setFilterCategory] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    loadInitial();
  }, []);

  const loadInitial = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const [prods, cats] = await Promise.all([
        productService.getAll(),
        categoryService.getAll()
      ]);
      setProducts(prods);
      setCategories(cats);
    } catch (err) {
      setErrorMsg(parseApiError(err, "Không thể tải dữ liệu thực đơn!").message);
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
        price: form.price === "" ? null : Number(form.price),
        imageUrl: form.imageUrl,
        categoryId: form.categoryId ? Number(form.categoryId) : null,
        active: form.active
      };
      if (editingId) {
        await productService.update(editingId, payload);
        setSuccessMsg("Cập nhật sản phẩm thành công!");
      } else {
        await productService.create(payload);
        setSuccessMsg("Thêm món mới thành công!");
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadInitial();
    } catch (err) {
      const parsed = parseApiError(err, "Không thể lưu sản phẩm!");
      setErrorMsg(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name || "",
      description: p.description || "",
      price: p.price ?? "",
      imageUrl: p.imageUrl || "",
      categoryId: p.categoryId ? String(p.categoryId) : "",
      active: p.active ?? true
    });
    setErrorMsg("");
    setFieldErrors({});
    setSuccessMsg("");
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Bạn có chắc muốn xóa món "${name}"?`)) return;
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await productService.remove(id);
      setSuccessMsg("Đã xóa món thành công!");
      if (editingId === id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      await loadInitial();
    } catch (err) {
      setErrorMsg(parseApiError(err, "Không thể xóa sản phẩm!").message);
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchCat = !filterCategory || String(p.categoryId) === filterCategory;
    const matchSearch = !searchKeyword.trim() || p.name.toLowerCase().includes(searchKeyword.trim().toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div>
      <h2 style={{ margin: "0 0 6px 0", color: "#3f2417" }}>🧋 Quản Lý Thực Đơn Trà Sữa</h2>
      <p style={{ margin: "0 0 20px 0", color: "#8c6f5e", fontSize: "14px" }}>
        Quản lý món uống, giá bán, danh mục và kiểm tra Validation trực tiếp từ Backend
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
        {/* Form CRUD */}
        <form onSubmit={handleSubmit} className="mt-card">
          <h3 style={{ margin: "0 0 14px 0", fontSize: "16px", color: "#7d472c" }}>
            {editingId ? `✏️ Sửa món #${editingId}` : "➕ Thêm món mới"}
          </h3>

          <div style={{ marginBottom: "12px" }}>
            <label style={labelStyle}>Tên món *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="VD: Trà Sữa Matcha Kem Cheese"
              style={inputStyle}
            />
            {fieldErrors.name && <div style={fieldErrStyle}>{fieldErrors.name}</div>}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "12px" }}>
            <div>
              <label style={labelStyle}>Giá bán (VNĐ) *</label>
              <input
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="VD: 38000"
                style={inputStyle}
              />
              {fieldErrors.price && <div style={fieldErrStyle}>{fieldErrors.price}</div>}
            </div>
            <div>
              <label style={labelStyle}>Danh mục</label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                style={inputStyle}
              >
                <option value="">-- Chọn danh mục --</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              {fieldErrors.categoryId && <div style={fieldErrStyle}>{fieldErrors.categoryId}</div>}
            </div>
          </div>

          <div style={{ marginBottom: "12px" }}>
            <label style={labelStyle}>Link hình ảnh (URL)</label>
            <input
              type="text"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="https://images.unsplash.com/..."
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: "12px" }}>
            <label style={labelStyle}>Mô tả hương vị</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Mô tả thành phần, hương vị..."
              style={{ ...inputStyle, resize: "vertical" }}
            />
            {fieldErrors.description && <div style={fieldErrStyle}>{fieldErrors.description}</div>}
          </div>

          <div style={{ marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
            <input
              id="prod-active"
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
            />
            <label htmlFor="prod-active" style={{ fontSize: "14px", color: "#5c3c2b" }}>Đang mở bán</label>
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            <button type="submit" disabled={saving} style={{ ...btnPrimary, flex: 1 }}>
              {saving ? "Đang lưu..." : editingId ? "Cập nhật món" : "Thêm món"}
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

        {/* Table */}
        <div style={cardStyle}>
          <div style={{ display: "flex", gap: "10px", marginBottom: "16px", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
            <h3 style={{ margin: 0, fontSize: "16px", color: "#7d472c" }}>
              Danh sách món ({filteredProducts.length})
            </h3>
            <div style={{ display: "flex", gap: "8px" }}>
              <input
                type="text"
                placeholder="🔍 Tìm tên món..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                style={{ ...inputStyle, width: "180px", padding: "7px 10px" }}
              />
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                style={{ ...inputStyle, width: "170px", padding: "7px 10px" }}
              >
                <option value="">Tất cả danh mục</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <p style={{ color: "#8c6f5e" }}>Đang tải danh sách sản phẩm...</p>
          ) : filteredProducts.length === 0 ? (
            <p style={{ color: "#8c6f5e", textAlign: "center", padding: "24px 0" }}>Không có sản phẩm nào phù hợp.</p>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
              <thead>
                <tr style={{ background: "#fdf8f3", borderBottom: "2px solid #f0e0d2", textAlign: "left" }}>
                  <th style={thStyle}>Món</th>
                  <th style={thStyle}>Danh mục</th>
                  <th style={thStyle}>Giá bán</th>
                  <th style={thStyle}>Trạng thái</th>
                  <th style={{ ...thStyle, textAlign: "right" }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => (
                  <tr key={p.id} style={{ borderBottom: "1px solid #f8eee5" }}>
                    <td style={tdStyle}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <img
                          src={p.imageUrl || "https://images.unsplash.com/photo-1558857563-b37cf52db0f1?w=120"}
                          alt={p.name}
                          style={{ width: "44px", height: "44px", objectFit: "cover", borderRadius: "8px", border: "1px solid #f0e0d2" }}
                        />
                        <div>
                          <div style={{ fontWeight: 600 }}>{p.name}</div>
                          <div style={{ fontSize: "12px", color: "#8c6f5e", maxWidth: "240px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {p.description || "—"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={tdStyle}>{p.categoryName || "Chưa phân loại"}</td>
                    <td style={{ ...tdStyle, fontWeight: 700, color: "#dc2626", whiteSpace: "nowrap" }}>
                      {Number(p.price || 0).toLocaleString("vi-VN")} đ
                    </td>
                    <td style={tdStyle}>
                      <span style={{
                        padding: "3px 10px",
                        borderRadius: "12px",
                        fontSize: "12px",
                        fontWeight: 600,
                        background: p.active !== false ? "#dcfce7" : "#f8eee5",
                        color: p.active !== false ? "#166534" : "#8c6f5e"
                      }}>
                        {p.active !== false ? "Đang bán" : "Ngưng bán"}
                      </span>
                    </td>
                    <td style={{ ...tdStyle, textAlign: "right", whiteSpace: "nowrap" }}>
                      <button onClick={() => handleEdit(p)} style={btnEdit}>Sửa</button>
                      <button onClick={() => handleDelete(p.id, p.name)} style={btnDelete}>Xóa</button>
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

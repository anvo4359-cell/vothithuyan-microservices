import React, { useEffect, useState } from "react";
import { recipeService } from "../../services/recipeService";
import { productService } from "../../services/productService";
import { parseApiError } from "../../services/errorHelper";

const EMPTY_FORM = {
  productId: "",
  ingredientName: "",
  quantity: "",
  unit: "ml",
  notes: ""
};

export default function RecipeManagePage() {
  const [recipes, setRecipes] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [filterProductId, setFilterProductId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const [recs, prods] = await Promise.all([
        recipeService.getAll(),
        productService.getAll()
      ]);
      setRecipes(recs);
      setProducts(prods);
    } catch (err) {
      setErrorMsg(parseApiError(err, "Không thể tải dữ liệu công thức pha chế!").message);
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
        productId: form.productId ? Number(form.productId) : null,
        ingredientName: form.ingredientName,
        quantity: form.quantity === "" ? null : Number(form.quantity),
        unit: form.unit,
        notes: form.notes
      };
      if (editingId) {
        await recipeService.update(editingId, payload);
        setSuccessMsg("Cập nhật định lượng pha chế thành công!");
      } else {
        await recipeService.create(payload);
        setSuccessMsg("Thêm công thức định lượng mới thành công!");
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadData();
    } catch (err) {
      const parsed = parseApiError(err, "Không thể lưu công thức pha chế!");
      setErrorMsg(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (r) => {
    setEditingId(r.id);
    setForm({
      productId: r.productId ? String(r.productId) : "",
      ingredientName: r.ingredientName || "",
      quantity: r.quantity ?? "",
      unit: r.unit || "ml",
      notes: r.notes || ""
    });
    setErrorMsg("");
    setFieldErrors({});
    setSuccessMsg("");
  };

  const handleDelete = async (id, ingredientName) => {
    if (!window.confirm(`Xóa định lượng nguyên liệu "${ingredientName}"?`)) return;
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await recipeService.remove(id);
      setSuccessMsg("Đã xóa định lượng thành công!");
      if (editingId === id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      await loadData();
    } catch (err) {
      setErrorMsg(parseApiError(err, "Không thể xóa công thức!").message);
    }
  };

  const visibleRecipes = recipes.filter(
    (r) => !filterProductId || String(r.productId) === filterProductId
  );

  return (
    <div>
      <h2 style={{ margin: "0 0 6px 0", color: "#3f2417" }}>🧪 Công Thức & Định Lượng Pha Chế Chuẩn</h2>
      <p style={{ margin: "0 0 20px 0", color: "#8c6f5e", fontSize: "14px" }}>
        Thiết lập định lượng chuẩn từng nguyên liệu cho từng món (phục vụ tự động hóa pha chế tại Màn hình Bếp KDS)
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
            {editingId ? `✏️ Sửa định lượng #${editingId}` : "➕ Thêm nguyên liệu vào công thức"}
          </h3>

          <div style={{ marginBottom: "12px" }}>
            <label style={labelStyle}>Món trà sữa *</label>
            <select
              value={form.productId}
              onChange={(e) => setForm({ ...form, productId: e.target.value })}
              style={inputStyle}
            >
              <option value="">-- Chọn món --</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            {fieldErrors.productId && <div style={fieldErrStyle}>{fieldErrors.productId}</div>}
          </div>

          <div style={{ marginBottom: "12px" }}>
            <label style={labelStyle}>Tên nguyên liệu *</label>
            <input
              type="text"
              value={form.ingredientName}
              onChange={(e) => setForm({ ...form, ingredientName: e.target.value })}
              placeholder="VD: Cốt trà Oolong nướng"
              style={inputStyle}
            />
            {fieldErrors.ingredientName && <div style={fieldErrStyle}>{fieldErrors.ingredientName}</div>}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "12px" }}>
            <div>
              <label style={labelStyle}>Định lượng *</label>
              <input
                type="number"
                step="0.1"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                placeholder="VD: 150"
                style={inputStyle}
              />
              {fieldErrors.quantity && <div style={fieldErrStyle}>{fieldErrors.quantity}</div>}
            </div>
            <div>
              <label style={labelStyle}>Đơn vị tính *</label>
              <input
                type="text"
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                placeholder="ml, gram, muỗng..."
                style={inputStyle}
              />
              {fieldErrors.unit && <div style={fieldErrStyle}>{fieldErrors.unit}</div>}
            </div>
          </div>

          <div style={{ marginBottom: "16px" }}>
            <label style={labelStyle}>Ghi chú pha chế cho Bếp</label>
            <input
              type="text"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="VD: Ủ ở 90 độ C, lắc đều với đá"
              style={inputStyle}
            />
            {fieldErrors.notes && <div style={fieldErrStyle}>{fieldErrors.notes}</div>}
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            <button type="submit" disabled={saving} style={{ ...btnPrimary, flex: 1 }}>
              {saving ? "Đang lưu..." : editingId ? "Cập nhật" : "Thêm định lượng"}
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
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", gap: "12px" }}>
            <h3 style={{ margin: 0, fontSize: "16px", color: "#7d472c" }}>
              Bảng định lượng pha chế ({visibleRecipes.length})
            </h3>
            <select
              value={filterProductId}
              onChange={(e) => setFilterProductId(e.target.value)}
              style={{ ...inputStyle, width: "220px", padding: "7px 10px" }}
            >
              <option value="">Tất cả các món</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          {loading ? (
            <p style={{ color: "#8c6f5e" }}>Đang tải công thức...</p>
          ) : visibleRecipes.length === 0 ? (
            <p style={{ color: "#8c6f5e", textAlign: "center", padding: "24px 0" }}>Chưa có định lượng pha chế nào.</p>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
              <thead>
                <tr style={{ background: "#fdf8f3", borderBottom: "2px solid #f0e0d2", textAlign: "left" }}>
                  <th style={thStyle}>Món trà sữa</th>
                  <th style={thStyle}>Nguyên liệu</th>
                  <th style={thStyle}>Định lượng</th>
                  <th style={thStyle}>Ghi chú Bếp</th>
                  <th style={{ ...thStyle, textAlign: "right" }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {visibleRecipes.map((r) => (
                  <tr key={r.id} style={{ borderBottom: "1px solid #f8eee5" }}>
                    <td style={{ ...tdStyle, fontWeight: 600, color: "#0369a1" }}>{r.productName || `Món #${r.productId}`}</td>
                    <td style={{ ...tdStyle, fontWeight: 500 }}>{r.ingredientName}</td>
                    <td style={{ ...tdStyle, fontWeight: 700 }}>{r.quantity} {r.unit}</td>
                    <td style={{ ...tdStyle, color: "#8c6f5e" }}>{r.notes || "—"}</td>
                    <td style={{ ...tdStyle, textAlign: "right", whiteSpace: "nowrap" }}>
                      <button onClick={() => handleEdit(r)} style={btnEdit}>Sửa</button>
                      <button onClick={() => handleDelete(r.id, r.ingredientName)} style={btnDelete}>Xóa</button>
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

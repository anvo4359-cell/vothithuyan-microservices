import React, { useEffect, useState } from "react";
import { employeeService, shiftService } from "../../services/employeeService";
import { parseApiError } from "../../services/errorHelper";

const EMPTY_EMP = {
  employeeCode: "",
  fullName: "",
  email: "",
  phone: "",
  role: "BARISTA",
  branchId: "1",
  employmentType: "FULL_TIME",
  active: true
};

const EMPTY_SHIFT = {
  employeeId: "",
  shiftDate: new Date().toISOString().slice(0, 10),
  shiftType: "MORNING",
  note: ""
};

export default function EmployeeManagePage() {
  const [tab, setTab] = useState("employees");
  const [employees, setEmployees] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [empForm, setEmpForm] = useState(EMPTY_EMP);
  const [editingId, setEditingId] = useState(null);
  const [shiftForm, setShiftForm] = useState(EMPTY_SHIFT);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const [emps, shs] = await Promise.all([
        employeeService.getAll(),
        shiftService.getAll().catch(() => [])
      ]);
      setEmployees(Array.isArray(emps) ? emps : []);
      setShifts(Array.isArray(shs) ? shs : []);
    } catch (err) {
      setErrorMsg(parseApiError(err, "Không thể kết nối Employee Service (Port 8084). Hãy bật employee-service!").message);
    } finally {
      setLoading(false);
    }
  };

  const handleEmpSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const payload = { ...empForm, branchId: Number(empForm.branchId) || 1 };
      if (editingId) {
        await employeeService.update(editingId, payload);
        setSuccessMsg("Cập nhật hồ sơ nhân viên thành công!");
      } else {
        await employeeService.create(payload);
        setSuccessMsg("Thêm nhân viên mới thành công!");
      }
      setEmpForm(EMPTY_EMP);
      setEditingId(null);
      await loadData();
    } catch (err) {
      setErrorMsg(parseApiError(err, "Không thể lưu nhân viên!").message);
    }
  };

  const handleShiftSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await shiftService.create({
        shiftDate: shiftForm.shiftDate,
        shiftType: shiftForm.shiftType,
        note: shiftForm.note,
        employee: { id: Number(shiftForm.employeeId) }
      });
      setShiftForm(EMPTY_SHIFT);
      setSuccessMsg("Đã xếp ca làm việc mới!");
      await loadData();
    } catch (err) {
      setErrorMsg(parseApiError(err, "Không thể tạo ca làm việc!").message);
    }
  };

  const handleCheckIn = async (id) => {
    try {
      await shiftService.checkIn(id);
      setSuccessMsg("Đã chấm công vào ca (Check-in)!");
      await loadData();
    } catch (err) {
      setErrorMsg(parseApiError(err, "Lỗi chấm công vào ca!").message);
    }
  };

  const handleCheckOut = async (id) => {
    try {
      await shiftService.checkOut(id);
      setSuccessMsg("Đã chấm công ra ca (Check-out)!");
      await loadData();
    } catch (err) {
      setErrorMsg(parseApiError(err, "Lỗi chấm công ra ca!").message);
    }
  };

  const handleDeleteEmp = async (id, name) => {
    if (!window.confirm(`Xóa nhân viên "${name}"?`)) return;
    try {
      await employeeService.remove(id);
      setSuccessMsg("Đã xóa nhân viên!");
      await loadData();
    } catch (err) {
      setErrorMsg(parseApiError(err, "Lỗi xóa nhân viên!").message);
    }
  };

  return (
    <div>
      <h2 style={{ margin: "0 0 6px 0", color: "#3f2417" }}>👥 Quản Lý Nhân Sự & Chấm Công Ca Làm</h2>
      <p style={{ margin: "0 0 16px 0", color: "#8c6f5e", fontSize: "14px" }}>
        Quản lý tài khoản nhân viên Full-time / Part-time, vai trò chi nhánh và chấm công ca (Employee Service – Port 8084)
      </p>

      <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
        <button onClick={() => setTab("employees")} style={tab === "employees" ? tabActive : tabIdle}>
          👤 Hồ sơ Nhân viên ({employees.length})
        </button>
        <button onClick={() => setTab("shifts")} style={tab === "shifts" ? tabActive : tabIdle}>
          🕒 Ca làm việc & Chấm công ({shifts.length})
        </button>
      </div>

      {errorMsg && <div style={errBox}>⚠️ {errorMsg}</div>}
      {successMsg && <div style={okBox}>✅ {successMsg}</div>}

      {tab === "employees" ? (
        <div className="mt-two-col">
          <form onSubmit={handleEmpSubmit} className="mt-card">
            <h3 style={{ margin: "0 0 12px 0", fontSize: "16px" }}>
              {editingId ? `✏️ Sửa nhân viên #${editingId}` : "➕ Thêm nhân viên mới"}
            </h3>

            <label style={labelStyle}>Mã nhân viên *</label>
            <input value={empForm.employeeCode} onChange={(e) => setEmpForm({ ...empForm, employeeCode: e.target.value })} placeholder="VD: NV-001" style={inputStyle} required />

            <label style={labelStyle}>Họ và tên *</label>
            <input value={empForm.fullName} onChange={(e) => setEmpForm({ ...empForm, fullName: e.target.value })} placeholder="Trần Văn Bảo" style={inputStyle} required />

            <label style={labelStyle}>Email</label>
            <input type="email" value={empForm.email} onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })} placeholder="bao@bobamilktea.vn" style={inputStyle} />

            <label style={labelStyle}>Số điện thoại</label>
            <input value={empForm.phone} onChange={(e) => setEmpForm({ ...empForm, phone: e.target.value })} placeholder="0909111222" style={inputStyle} />

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
              <div>
                <label style={labelStyle}>Vai trò</label>
                <select value={empForm.role} onChange={(e) => setEmpForm({ ...empForm, role: e.target.value })} style={inputStyle}>
                  <option value="MANAGER">MANAGER (Quản lý)</option>
                  <option value="BARISTA">BARISTA (Pha chế)</option>
                  <option value="CASHIER">CASHIER (Thu ngân)</option>
                  <option value="SHIPPER">SHIPPER (Giao hàng)</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Loại hình</label>
                <select value={empForm.employmentType} onChange={(e) => setEmpForm({ ...empForm, employmentType: e.target.value })} style={inputStyle}>
                  <option value="FULL_TIME">Full-time</option>
                  <option value="PART_TIME">Part-time</option>
                </select>
              </div>
            </div>

            <label style={labelStyle}>Chi nhánh (Branch ID)</label>
            <input type="number" min="1" value={empForm.branchId} onChange={(e) => setEmpForm({ ...empForm, branchId: e.target.value })} style={inputStyle} />

            <div style={{ display: "flex", gap: "8px" }}>
              <button type="submit" style={{ ...btnPrimary, flex: 1 }}>
                {editingId ? "Cập nhật" : "Thêm nhân viên"}
              </button>
              {editingId && (
                <button type="button" onClick={() => { setEditingId(null); setEmpForm(EMPTY_EMP); }} style={btnSecondary}>Hủy</button>
              )}
            </div>
          </form>

          <div style={cardStyle}>
            <h3 style={{ margin: "0 0 12px 0", fontSize: "16px" }}>Danh sách nhân viên ({employees.length})</h3>
            {loading ? (
              <p style={{ color: "#8c6f5e" }}>Đang tải dữ liệu...</p>
            ) : employees.length === 0 ? (
              <p style={{ color: "#8c6f5e", textAlign: "center", padding: "24px 0" }}>Chưa có nhân viên nào.</p>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                <thead>
                  <tr style={{ background: "#fdf8f3", borderBottom: "2px solid #f0e0d2", textAlign: "left" }}>
                    <th style={thStyle}>Mã / Họ tên</th>
                    <th style={thStyle}>Vai trò</th>
                    <th style={thStyle}>Loại hình</th>
                    <th style={thStyle}>Chi nhánh</th>
                    <th style={{ ...thStyle, textAlign: "right" }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((e) => (
                    <tr key={e.id} style={{ borderBottom: "1px solid #f8eee5" }}>
                      <td style={tdStyle}>
                        <div style={{ fontWeight: 600 }}>{e.fullName}</div>
                        <div style={{ fontSize: "12px", color: "#8c6f5e" }}>{e.employeeCode} • {e.phone || e.email}</div>
                      </td>
                      <td style={tdStyle}><strong>{e.role}</strong></td>
                      <td style={tdStyle}>
                        <span style={{
                          padding: "2px 8px", borderRadius: "10px", fontSize: "11px", fontWeight: 600,
                          background: e.employmentType === "FULL_TIME" ? "#dbeafe" : "#fef3c7",
                          color: e.employmentType === "FULL_TIME" ? "#1e40af" : "#92400e"
                        }}>{e.employmentType}</span>
                      </td>
                      <td style={tdStyle}>CN #{e.branchId || 1}</td>
                      <td style={{ ...tdStyle, textAlign: "right", whiteSpace: "nowrap" }}>
                        <button onClick={() => { setEditingId(e.id); setEmpForm({ employeeCode: e.employeeCode || "", fullName: e.fullName || "", email: e.email || "", phone: e.phone || "", role: e.role || "BARISTA", branchId: String(e.branchId || 1), employmentType: e.employmentType || "FULL_TIME", active: e.active ?? true }); }} style={btnEdit}>Sửa</button>
                        <button onClick={() => handleDeleteEmp(e.id, e.fullName)} style={btnDelete}>Xóa</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-two-col">
          <form onSubmit={handleShiftSubmit} className="mt-card">
            <h3 style={{ margin: "0 0 12px 0", fontSize: "16px" }}>➕ Xếp ca làm việc</h3>

            <label style={labelStyle}>Nhân viên *</label>
            <select value={shiftForm.employeeId} onChange={(e) => setShiftForm({ ...shiftForm, employeeId: e.target.value })} style={inputStyle} required>
              <option value="">-- Chọn nhân viên --</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>{e.fullName} ({e.employeeCode})</option>
              ))}
            </select>

            <label style={labelStyle}>Ngày làm việc *</label>
            <input type="date" value={shiftForm.shiftDate} onChange={(e) => setShiftForm({ ...shiftForm, shiftDate: e.target.value })} style={inputStyle} required />

            <label style={labelStyle}>Ca làm</label>
            <select value={shiftForm.shiftType} onChange={(e) => setShiftForm({ ...shiftForm, shiftType: e.target.value })} style={inputStyle}>
              <option value="MORNING">Ca Sáng (MORNING)</option>
              <option value="AFTERNOON">Ca Chiều (AFTERNOON)</option>
              <option value="EVENING">Ca Tối (EVENING)</option>
            </select>

            <label style={labelStyle}>Ghi chú</label>
            <input value={shiftForm.note} onChange={(e) => setShiftForm({ ...shiftForm, note: e.target.value })} placeholder="VD: Hỗ trợ giờ cao điểm" style={inputStyle} />

            <button type="submit" style={{ ...btnPrimary, width: "100%" }}>Lưu lịch ca</button>
          </form>

          <div style={cardStyle}>
            <h3 style={{ margin: "0 0 12px 0", fontSize: "16px" }}>Bảng chấm công ca ({shifts.length})</h3>
            {shifts.length === 0 ? (
              <p style={{ color: "#8c6f5e", textAlign: "center", padding: "24px 0" }}>Chưa có ca làm việc nào.</p>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                <thead>
                  <tr style={{ background: "#fdf8f3", borderBottom: "2px solid #f0e0d2", textAlign: "left" }}>
                    <th style={thStyle}>Ngày / Ca</th>
                    <th style={thStyle}>Check-in</th>
                    <th style={thStyle}>Check-out</th>
                    <th style={thStyle}>Trạng thái</th>
                    <th style={{ ...thStyle, textAlign: "right" }}>Chấm công</th>
                  </tr>
                </thead>
                <tbody>
                  {shifts.map((s) => (
                    <tr key={s.id} style={{ borderBottom: "1px solid #f8eee5" }}>
                      <td style={tdStyle}>
                        <div style={{ fontWeight: 600 }}>{s.shiftDate} • {s.shiftType}</div>
                        <div style={{ fontSize: "12px", color: "#8c6f5e" }}>{s.note || "—"}</div>
                      </td>
                      <td style={tdStyle}>{s.checkInTime || "—"}</td>
                      <td style={tdStyle}>{s.checkOutTime || "—"}</td>
                      <td style={tdStyle}><strong>{s.status}</strong></td>
                      <td style={{ ...tdStyle, textAlign: "right", whiteSpace: "nowrap" }}>
                        <button onClick={() => handleCheckIn(s.id)} style={{ ...btnEdit, background: "#16a34a" }}>Vào ca</button>
                        <button onClick={() => handleCheckOut(s.id)} style={{ ...btnEdit, background: "#0369a1" }}>Ra ca</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const cardStyle = { background: "rgba(255,255,255,0.94)", padding: "18px", borderRadius: "18px", boxShadow: "0 6px 20px rgba(124,58,237,0.06)", border: "1px solid #f7ece2", overflowX: "auto" };
const errBox = { background: "#fff1f2", color: "#be123c", padding: "12px 16px", borderRadius: "12px", marginBottom: "16px", fontSize: "14px", border: "1px solid #fecdd3" };
const okBox = { background: "#dcfce7", color: "#166534", padding: "12px 16px", borderRadius: "12px", marginBottom: "16px", fontSize: "14px" };
const tabActive = { background: "linear-gradient(90deg, #9b5e3f, #c07a54)", color: "white", border: "none", padding: "9px 16px", borderRadius: "999px", fontWeight: 700, cursor: "pointer" };
const tabIdle = { background: "white", color: "#5b3724", border: "1px solid #ebd8c8", padding: "9px 16px", borderRadius: "999px", fontWeight: 600, cursor: "pointer" };
const labelStyle = { display: "block", fontSize: "12px", fontWeight: 600, color: "#5b3724", marginBottom: "3px" };
const inputStyle = { width: "100%", padding: "8px 10px", marginBottom: "10px", borderRadius: "10px", border: "1px solid #ebd8c8", fontSize: "13px" };
const btnPrimary = { background: "linear-gradient(90deg, #9b5e3f, #c07a54)", color: "white", border: "none", padding: "9px 14px", borderRadius: "10px", fontWeight: 700, cursor: "pointer" };
const btnSecondary = { background: "#f0e0d2", color: "#5c3c2b", border: "none", padding: "9px 12px", borderRadius: "6px", fontWeight: 600, cursor: "pointer" };
const btnEdit = { background: "#2563eb", color: "white", border: "none", padding: "5px 9px", borderRadius: "5px", cursor: "pointer", marginRight: "5px", fontSize: "12px" };
const btnDelete = { background: "#dc2626", color: "white", border: "none", padding: "5px 9px", borderRadius: "5px", cursor: "pointer", fontSize: "12px" };
const thStyle = { padding: "9px 10px", color: "#6e4e3d", fontWeight: 600 };
const tdStyle = { padding: "9px 10px", color: "#7d472c" };

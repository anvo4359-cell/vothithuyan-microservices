import React, { useMemo, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  HomeIcon,
  BagIcon,
  CupIcon,
  FolderIcon,
  CubeIcon,
  FlaskIcon,
  ChefIcon,
  TruckIcon,
  StoreIcon,
  UsersIcon,
  GearIcon,
  LogoutIcon,
  BellIcon,
  SearchIcon,
  MaximizeIcon,
  SunIcon,
  ChevronDownIcon
} from "../components/Icons";

const MENU_ITEMS = [
  {
    key: "dashboard",
    label: "Tổng quan",
    to: "/admin",
    end: true,
    Icon: HomeIcon
  },
  {
    key: "orders",
    label: "Quản lý đơn hàng",
    Icon: BagIcon,
    children: [
      { to: "/admin/orders", label: "Đơn hàng (8082)", Icon: BagIcon },
      { to: "/admin/kitchen", label: "Màn hình Bếp KDS", Icon: ChefIcon },
      { to: "/admin/deliveries", label: "Vận chuyển (8085)", Icon: TruckIcon }
    ]
  },
  {
    key: "stores",
    label: "Quản lý cửa hàng",
    Icon: StoreIcon,
    children: [
      { to: "/admin/branches", label: "Chi nhánh (8086)", Icon: StoreIcon },
      { to: "/admin/equipments", label: "Trang thiết bị", Icon: GearIcon }
    ]
  },
  {
    key: "products",
    label: "Quản lý sản phẩm",
    Icon: CupIcon,
    children: [
      { to: "/admin/products", label: "Sản phẩm trà sữa", Icon: CupIcon },
      { to: "/admin/categories", label: "Danh mục món", Icon: FolderIcon },
      { to: "/admin/toppings", label: "Topping & Kho", Icon: CubeIcon },
      { to: "/admin/recipes", label: "Công thức pha chế", Icon: FlaskIcon }
    ]
  },
  {
    key: "employees",
    label: "Nhân sự & Ca làm",
    to: "/admin/employees",
    Icon: UsersIcon
  }
];

const QUICK_ROUTES = [
  { label: "Tổng quan Dashboard", to: "/admin", keywords: "tong quan dashboard bao cao doanh thu" },
  { label: "Quản lý đơn hàng", to: "/admin/orders", keywords: "don hang order hoa don" },
  { label: "Màn hình Bếp KDS", to: "/admin/kitchen", keywords: "bep kds pha che" },
  { label: "Vận chuyển & Giao hàng", to: "/admin/deliveries", keywords: "van chuyen giao hang shipper delivery" },
  { label: "Sản phẩm trà sữa", to: "/admin/products", keywords: "san pham tra sua mon menu" },
  { label: "Danh mục món", to: "/admin/categories", keywords: "danh muc category" },
  { label: "Topping & Nguyên liệu", to: "/admin/toppings", keywords: "topping kho nguyen lieu sap het" },
  { label: "Công thức pha chế", to: "/admin/recipes", keywords: "cong thuc recipe" },
  { label: "Chi nhánh cửa hàng", to: "/admin/branches", keywords: "chi nhanh cua hang branch" },
  { label: "Nhân sự & Ca làm", to: "/admin/employees", keywords: "nhan su nhan vien ca lam employee" },
  { label: "Trang thiết bị", to: "/admin/equipments", keywords: "thiet bi may moc equipment" }
];

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [warmMode, setWarmMode] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [openGroups, setOpenGroups] = useState({
    orders: false,
    stores: false,
    products: false
  });

  const toggleGroup = (key) => {
    if (collapsed) {
      const target = MENU_ITEMS.find((m) => m.key === key);
      if (target?.children?.[0]) navigate(target.children[0].to);
      return;
    }
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isGroupActive = (item) =>
    item.children?.some((child) => location.pathname.startsWith(child.to));

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const searchSuggestions = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return [];
    return QUICK_ROUTES.filter(
      (r) => r.label.toLowerCase().includes(q) || r.keywords.includes(q)
    ).slice(0, 5);
  }, [searchText]);

  const handleSearchKeyDown = (e) => {
    if (e.key === "Enter" && searchSuggestions.length > 0) {
      navigate(searchSuggestions[0].to);
      setSearchText("");
      setSearchFocused(false);
    }
  };

  return (
    <div className={`mt-admin-shell${warmMode ? " hm-warm-mode" : ""}`}>
      {/* Sidebar kem ấm BoBa Milk Tea */}
      <aside className={`mt-sidebar${collapsed ? " collapsed" : ""}`}>
        {/* Brand */}
        <div
          className="mt-brand"
          style={{ justifyContent: collapsed ? "center" : "flex-start", cursor: "pointer" }}
          onClick={() => navigate("/admin")}
        >
          <img
            src="/images/boba-cup.jpg"
            alt="BoBa Milk Tea"
            className="hm-brand-logo"
          />
          {!collapsed && (
            <div style={{ minWidth: 0 }}>
              <div className="hm-brand-name">BoBa Milk Tea</div>
              <div className="hm-brand-sub">Trà sữa &amp; hơn thế nữa ♡</div>
            </div>
          )}
        </div>

        {/* Admin Profile Card */}
        {!collapsed ? (
          <div className="hm-profile-box">
            <img
              src="/images/boba-avatar.jpg"
              alt="Admin"
              className="hm-profile-avatar"
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: "13.5px",
                  fontWeight: 700,
                  color: "#432517",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis"
                }}
              >
                Nguyễn Quản Trị
              </div>
              <span className="hm-role-pill">Admin</span>
            </div>
            <ChevronDownIcon size={15} color="#8c6d5c" />
          </div>
        ) : (
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "14px" }}>
            <img
              src="/images/boba-avatar.jpg"
              alt="Admin"
              className="hm-profile-avatar"
              title="Nguyễn Quản Trị (Admin)"
            />
          </div>
        )}

        {/* Navigation */}
        <nav className="mt-nav">
          {MENU_ITEMS.map((item) => {
            const Icon = item.Icon;
            if (!item.children) {
              return (
                <NavLink
                  key={item.key}
                  to={item.to}
                  end={item.end}
                  title={item.label}
                  className={({ isActive }) => `mt-nav-link${isActive ? " active" : ""}`}
                  style={{ justifyContent: collapsed ? "center" : "flex-start" }}
                >
                  {({ isActive }) => (
                    <>
                      <Icon size={18} color={isActive ? "#ffffff" : "#6c4835"} />
                      {!collapsed && <span>{item.label}</span>}
                    </>
                  )}
                </NavLink>
              );
            }

            const activeGroup = isGroupActive(item);
            const isOpen = openGroups[item.key] || activeGroup;

            return (
              <div key={item.key}>
                <button
                  type="button"
                  onClick={() => toggleGroup(item.key)}
                  title={item.label}
                  className={`mt-nav-link${activeGroup ? " active" : ""}`}
                  style={{ justifyContent: collapsed ? "center" : "space-between" }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "11px", minWidth: 0 }}>
                    <Icon size={18} color={activeGroup ? "#ffffff" : "#6c4835"} />
                    {!collapsed && <span>{item.label}</span>}
                  </span>
                  {!collapsed && (
                    <span
                      style={{
                        display: "inline-flex",
                        transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                        transition: "transform 0.18s ease"
                      }}
                    >
                      <ChevronDownIcon size={15} color={activeGroup ? "#ffffff" : "#8c6d5c"} />
                    </span>
                  )}
                </button>

                {!collapsed && isOpen && (
                  <div className="hm-nav-sublist">
                    {item.children.map((sub) => {
                      const SubIcon = sub.Icon;
                      return (
                        <NavLink
                          key={sub.to}
                          to={sub.to}
                          className={({ isActive }) =>
                            `hm-nav-sublink${isActive ? " active" : ""}`
                          }
                        >
                          <SubIcon size={15} />
                          <span>{sub.label}</span>
                        </NavLink>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          <div
            style={{
              height: "1px",
              background: "rgba(155, 94, 63, 0.12)",
              margin: "8px 6px"
            }}
          />

          <NavLink
            to="/"
            title="Về trang Khách hàng"
            className="mt-nav-link"
            style={{ justifyContent: collapsed ? "center" : "flex-start" }}
          >
            <LogoutIcon size={18} color="#7c5643" />
            {!collapsed && <span>Về trang Khách hàng</span>}
          </NavLink>
        </nav>

        {/* Bottom Milk Tea Artwork */}
        {!collapsed && (
          <div className="mt-sidebar-art">
            <img src="/images/boba-cup.jpg" alt="BoBa Milk Tea Cup" />
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="mt-main-col">
        <header className="mt-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: "12px", flex: 1, minWidth: 0 }}>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label="Thu gọn menu"
              className="hm-icon-btn"
              title={collapsed ? "Mở rộng menu" : "Thu gọn menu"}
            >
              <span style={{ fontSize: "18px", lineHeight: 1 }}>☰</span>
            </button>

            <div className="hm-search-wrap">
              <span style={{ position: "absolute", left: "14px", pointerEvents: "none", display: "flex" }}>
                <SearchIcon size={16} color="#967867" />
              </span>
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Tìm kiếm nhanh..."
                className="hm-search-input"
              />

              {searchFocused && searchSuggestions.length > 0 && (
                <div
                  style={{
                    position: "absolute",
                    top: "46px",
                    left: 0,
                    right: 0,
                    background: "#ffffff",
                    border: "1px solid #eeddce",
                    borderRadius: "14px",
                    boxShadow: "0 12px 28px rgba(125, 71, 44, 0.14)",
                    padding: "6px",
                    zIndex: 60
                  }}
                >
                  {searchSuggestions.map((item) => (
                    <button
                      key={item.to}
                      type="button"
                      onMouseDown={() => {
                        navigate(item.to);
                        setSearchText("");
                      }}
                      style={{
                        width: "100%",
                        textAlign: "left",
                        border: "none",
                        background: "transparent",
                        padding: "9px 12px",
                        borderRadius: "10px",
                        color: "#432517",
                        fontSize: "13px",
                        fontWeight: 600,
                        cursor: "pointer",
                        fontFamily: "inherit"
                      }}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Action Icons */}
          <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0, position: "relative" }}>
            <button
              type="button"
              className="hm-icon-btn"
              title="Thông báo"
              onClick={() => setShowNotif((s) => !s)}
            >
              <BellIcon size={19} color="#5c3a28" />
              <span
                style={{
                  position: "absolute",
                  top: "5px",
                  right: "6px",
                  width: "15px",
                  height: "15px",
                  borderRadius: "50%",
                  background: "#d9534f",
                  color: "#ffffff",
                  fontSize: "9.5px",
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "1.5px solid #fdf6f0"
                }}
              >
                3
              </span>
            </button>

            <button
              type="button"
              className="hm-icon-btn"
              title="Toàn màn hình"
              onClick={toggleFullscreen}
            >
              <MaximizeIcon size={18} color="#5c3a28" />
            </button>

            <button
              type="button"
              className="hm-icon-btn"
              title={warmMode ? "Nền sáng kem" : "Nền trà sữa ấm"}
              onClick={() => setWarmMode((w) => !w)}
              style={{ background: warmMode ? "#eedbc9" : "transparent" }}
            >
              <SunIcon size={19} color="#5c3a28" />
            </button>

            {showNotif && (
              <div
                style={{
                  position: "absolute",
                  top: "46px",
                  right: 0,
                  width: "290px",
                  background: "#ffffff",
                  border: "1px solid #eeddce",
                  borderRadius: "16px",
                  boxShadow: "0 14px 32px rgba(125, 71, 44, 0.15)",
                  padding: "12px 14px",
                  zIndex: 60
                }}
              >
                <div style={{ fontWeight: 700, fontSize: "13.5px", color: "#3f2417", marginBottom: "8px" }}>
                  Thông báo hệ thống
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "12.5px", color: "#6f503f" }}>
                  <div style={{ padding: "8px 10px", borderRadius: "10px", background: "#fdf5ee" }}>
                    <strong style={{ color: "#3f2417" }}>Đơn mới</strong> vừa được gửi đến Bếp KDS.
                  </div>
                  <div style={{ padding: "8px 10px", borderRadius: "10px", background: "#fdf5ee" }}>
                    <strong style={{ color: "#9b5e3f" }}>Kho Topping:</strong> Kiểm tra các món sắp hết nguyên liệu.
                  </div>
                  <div style={{ padding: "8px 10px", borderRadius: "10px", background: "#fdf5ee" }}>
                    <strong style={{ color: "#2d8a4e" }}>BoBa Milk Tea:</strong> Đồng bộ 6 Microservices sẵn sàng.
                  </div>
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="mt-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

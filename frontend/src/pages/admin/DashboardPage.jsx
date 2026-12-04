import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { productService } from "../../services/productService";
import { categoryService } from "../../services/categoryService";
import { toppingService } from "../../services/toppingService";
import { orderService } from "../../services/orderService";
import {
  CartIcon,
  ReceiptIcon,
  UsersIcon,
  CubeIcon,
  ChartBarIcon,
  PieChartIcon,
  CalendarIcon,
  StarIcon
} from "../../components/Icons";

const STATUS_BADGE = {
  COMPLETED: { bg: "#e5f5e8", color: "#2d8a4e", label: "Hoàn thành" },
  PREPARING: { bg: "#fdecd8", color: "#c17029", label: "Đang xử lý" },
  PENDING: { bg: "#fdecd8", color: "#b66824", label: "Đang xử lý" },
  DELIVERING: { bg: "#e3f0fb", color: "#2f6fa3", label: "Đang giao" },
  CANCELLED: { bg: "#fde8e8", color: "#c43b3b", label: "Đã hủy" }
};

const FALLBACK_ORDERS = [
  {
    id: "demo-1",
    orderCode: "HD20261203-001",
    timeLabel: "12:45",
    totalAmount: 125000,
    status: "COMPLETED",
    thumb: "/images/drink-pearl.jpg"
  },
  {
    id: "demo-2",
    orderCode: "HD20261203-002",
    timeLabel: "12:40",
    totalAmount: 89000,
    status: "PREPARING",
    thumb: "/images/drink-peach.jpg"
  },
  {
    id: "demo-3",
    orderCode: "HD20261203-003",
    timeLabel: "12:35",
    totalAmount: 110000,
    status: "DELIVERING",
    thumb: "/images/drink-matcha.jpg"
  },
  {
    id: "demo-4",
    orderCode: "HD20261203-004",
    timeLabel: "12:30",
    totalAmount: 75000,
    status: "COMPLETED",
    thumb: "/images/drink-oolong.jpg"
  }
];

const FALLBACK_BEST_SELLERS = [
  { id: "b1", name: "Trà sữa trân châu", sold: "2.850 ly", image: "/images/drink-pearl.jpg" },
  { id: "b2", name: "Trà sữa matcha", sold: "1.920 ly", image: "/images/drink-matcha.jpg" },
  { id: "b3", name: "Trà đào cam sả", sold: "1.720 ly", image: "/images/drink-peach.jpg" },
  { id: "b4", name: "Trà sữa socola", sold: "1.680 ly", image: "/images/drink-choco.jpg" },
  { id: "b5", name: "Trà sữa ô long", sold: "1.420 ly", image: "/images/drink-oolong.jpg" }
];

const PERIOD_SERIES = {
  "7d": {
    labels: ["T2", "T3", "T4", "T5", "T6", "T7", "CN"],
    values: [5.4, 8.2, 10.1, 12.6, 14.2, 10.4, 13.0],
    unit: "M"
  },
  "30d": {
    labels: ["Tuần 1", "Tuần 2", "Tuần 3", "Tuần 4", "Tuần 5", "Tuần 6", "Tuần 7"],
    values: [28.5, 34.2, 31.0, 42.8, 39.4, 46.5, 44.1],
    unit: "M"
  },
  "12m": {
    labels: ["T2", "T4", "T6", "T8", "T10", "T11", "T12"],
    values: [85, 98, 114, 128, 142, 136, 158],
    unit: "M"
  }
};

const MONTH_OPTIONS = [
  "Tháng 12, 2026",
  "Tháng 11, 2026",
  "Tháng 10, 2026",
  "Tháng 09, 2026"
];

const DRINK_FALLBACKS = [
  "/images/drink-pearl.jpg",
  "/images/drink-matcha.jpg",
  "/images/drink-peach.jpg",
  "/images/drink-choco.jpg",
  "/images/drink-oolong.jpg"
];

function resolveDrinkImage(name = "", imageUrl = "", index = 0) {
  if (imageUrl && (imageUrl.startsWith("http") || imageUrl.startsWith("/"))) {
    return imageUrl;
  }
  const lower = name.toLowerCase();
  if (lower.includes("matcha") || lower.includes("trà xanh")) return "/images/drink-matcha.jpg";
  if (lower.includes("đào") || lower.includes("cam") || lower.includes("trái cây")) return "/images/drink-peach.jpg";
  if (lower.includes("socola") || lower.includes("cacao") || lower.includes("choco")) return "/images/drink-choco.jpg";
  if (lower.includes("ô long") || lower.includes("oolong")) return "/images/drink-oolong.jpg";
  if (lower.includes("trân châu") || lower.includes("đường đen")) return "/images/drink-pearl.jpg";
  return DRINK_FALLBACKS[index % DRINK_FALLBACKS.length];
}

export default function DashboardPage() {
  const [stats, setStats] = useState({
    revenue: 12500000,
    orders: 124,
    customers: 86,
    lowStock: 8,
    hasLiveData: false
  });
  const [recentOrders, setRecentOrders] = useState(FALLBACK_ORDERS);
  const [bestSellers, setBestSellers] = useState(FALLBACK_BEST_SELLERS);
  const [categorySlices, setCategorySlices] = useState([
    { name: "Trà sữa", percent: 68, color: "#8E573B" },
    { name: "Trà trái cây", percent: 18, color: "#E8B88A" },
    { name: "Topping & Khác", percent: 14, color: "#E7AEA4" }
  ]);
  const [liveChart7d, setLiveChart7d] = useState(null);
  const [period, setPeriod] = useState("7d");
  const [selectedMonth, setSelectedMonth] = useState(MONTH_OPTIONS[0]);
  const [warning, setWarning] = useState("");

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setWarning("");
    const [prodRes, catRes, topRes, ordRes] = await Promise.allSettled([
      productService.getAll(),
      categoryService.getAll(),
      toppingService.getAll(),
      orderService.getAll()
    ]);

    const products = prodRes.status === "fulfilled" && Array.isArray(prodRes.value) ? prodRes.value : [];
    const categories = catRes.status === "fulfilled" && Array.isArray(catRes.value) ? catRes.value : [];
    const toppings = topRes.status === "fulfilled" && Array.isArray(topRes.value) ? topRes.value : [];
    const orders = ordRes.status === "fulfilled" && Array.isArray(ordRes.value) ? ordRes.value : [];

    const failed = [];
    if (prodRes.status === "rejected") failed.push("Menu Service (8081)");
    if (ordRes.status === "rejected") failed.push("Order Service (8082)");
    if (failed.length > 0) {
      setWarning(`Đang hiển thị dữ liệu mẫu giao diện (chưa kết nối: ${failed.join(", ")}).`);
    }

    if (orders.length > 0) {
      const validOrders = orders.filter((o) => o.status !== "CANCELLED");
      const totalRevenue = validOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
      const uniqueCustomers = new Set(
        orders.map((o) => o.customerPhone || o.customerName).filter(Boolean)
      ).size;
      const outOfStockCount =
        toppings.filter((t) => t.inStock === false).length +
        products.filter((p) => p.active === false).length;

      setStats({
        revenue: totalRevenue,
        orders: orders.length,
        customers: uniqueCustomers || orders.length,
        lowStock: outOfStockCount,
        hasLiveData: true
      });

      const mappedOrders = [...orders]
        .reverse()
        .slice(0, 4)
        .map((o, idx) => {
          const d = o.createdAt ? new Date(o.createdAt) : null;
          const timeLabel =
            d && !isNaN(d.getTime())
              ? d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
              : "Hôm nay";
          return {
            id: o.id,
            orderCode: o.orderCode || `HD-${o.id}`,
            timeLabel,
            totalAmount: Number(o.totalAmount || 0),
            status: o.status || "PENDING",
            thumb: DRINK_FALLBACKS[idx % DRINK_FALLBACKS.length]
          };
        });
      setRecentOrders(mappedOrders);

      const buckets = [0, 0, 0, 0, 0, 0, 0];
      validOrders.forEach((o, idx) => {
        const d = o.createdAt ? new Date(o.createdAt) : null;
        const dayIdx = d && !isNaN(d.getTime()) ? (d.getDay() + 6) % 7 : idx % 7;
        buckets[dayIdx] += Number(o.totalAmount || 0) / 1000;
      });
      if (buckets.some((v) => v > 0)) {
        setLiveChart7d({
          labels: ["T2", "T3", "T4", "T5", "T6", "T7", "CN"],
          values: buckets,
          unit: "k"
        });
      }
    }

    if (products.length > 0) {
      const top5 = products.slice(0, 5).map((p, idx) => ({
        id: p.id,
        name: p.name,
        sold: `${Number(p.price || 0).toLocaleString("vi-VN")}đ`,
        image: resolveDrinkImage(p.name, p.imageUrl, idx)
      }));
      setBestSellers(top5);

      if (categories.length > 0) {
        const counts = categories.map((c) => ({
          name: c.name,
          count: products.filter((p) => Number(p.categoryId) === Number(c.id)).length
        }));
        const totalP = counts.reduce((s, x) => s + x.count, 0);
        if (totalP > 0) {
          const sorted = counts.filter((c) => c.count > 0).sort((a, b) => b.count - a.count);
          const palette = ["#8E573B", "#E8B88A", "#E7AEA4"];
          const topTwo = sorted.slice(0, 2);
          const restCount = sorted.slice(2).reduce((s, x) => s + x.count, 0);
          const rawSlices = [
            ...topTwo.map((item, idx) => ({
              name: item.name,
              percent: Math.round((item.count / totalP) * 100),
              color: palette[idx]
            }))
          ];
          if (restCount > 0) {
            const used = rawSlices.reduce((s, x) => s + x.percent, 0);
            rawSlices.push({
              name: "Khác",
              percent: Math.max(100 - used, 1),
              color: palette[2]
            });
          }
          if (rawSlices.length > 0) setCategorySlices(rawSlices);
        }
      }
    }
  };

  const activeSeries = useMemo(() => {
    if (period === "7d" && liveChart7d) return liveChart7d;
    return PERIOD_SERIES[period];
  }, [period, liveChart7d]);

  return (
    <div>
      {/* Welcome Row + Month Picker */}
      <div className="hm-welcome-row">
        <div
          className="mt-banner"
          style={{
            backgroundImage: `linear-gradient(90deg, rgba(248, 228, 211, 0.96) 0%, rgba(251, 236, 224, 0.88) 54%, rgba(248, 228, 211, 0.12) 100%), url('/images/boba-banner.jpg')`
          }}
        >
          <div style={{ maxWidth: "66%", zIndex: 2 }}>
            <h1
              style={{
                margin: "0 0 6px 0",
                fontSize: "25px",
                fontWeight: 800,
                color: "#3f2417",
                letterSpacing: "-0.02em"
              }}
            >
              Chào mừng trở lại! 👋
            </h1>
            <p style={{ margin: 0, fontSize: "14px", color: "#7c5c4a", fontWeight: 500 }}>
              Cùng <strong>BoBa Milk Tea</strong> quản lý cửa hàng hiệu quả hơn nhé!
            </p>
          </div>
        </div>

        <div className="hm-month-select-wrap">
          <CalendarIcon size={16} color="#7c5643" />
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="hm-month-select"
            aria-label="Chọn tháng thống kê"
          >
            {MONTH_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>

      {warning && (
        <div
          style={{
            background: "#fff5eb",
            color: "#9a5425",
            padding: "9px 14px",
            borderRadius: "12px",
            marginBottom: "16px",
            border: "1px solid #f2d7be",
            fontSize: "12.5px",
            fontWeight: 500,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px"
          }}
        >
          <span>☕ {warning}</span>
          <button
            type="button"
            onClick={loadDashboard}
            style={{
              border: "none",
              background: "#9b5e3f",
              color: "#fff",
              borderRadius: "999px",
              padding: "4px 12px",
              fontSize: "11.5px",
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: "inherit"
            }}
          >
            Thử kết nối lại
          </button>
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="mt-kpi-grid">
        <KpiCard
          icon={<CartIcon size={20} color="#ffffff" />}
          iconBg="#9b5e3f"
          title="Doanh thu hôm nay"
          value={`${stats.revenue.toLocaleString("vi-VN")}đ`}
          trend="↑ +12%"
          waveColor="#f1ccb0"
        />
        <KpiCard
          icon={<ReceiptIcon size={20} color="#6b3e26" />}
          iconBg="#f4d7bd"
          title="Số đơn hôm nay"
          value={stats.orders}
          trend="↑ +8%"
          waveColor="#f3d4b8"
        />
        <KpiCard
          icon={<UsersIcon size={20} color="#6b3e26" />}
          iconBg="#f4d7bd"
          title="Khách hàng mới"
          value={stats.customers}
          trend="↑ +10%"
          waveColor="#f3d4b8"
        />
        <KpiCard
          icon={<CubeIcon size={20} color="#6b3e26" />}
          iconBg="#f4d7bd"
          title="Sản phẩm sắp hết"
          value={stats.lowStock}
          actionLink={{ to: "/admin/toppings", label: "Xem chi tiết →" }}
          waveColor="#f6dfd0"
        />
      </div>

      {/* Middle 3-Column Row: Revenue Chart + Category Donut + Recent Orders */}
      <div className="hm-mid-grid">
        {/* Revenue Area Chart */}
        <div className="mt-card" style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "10px",
              marginBottom: "14px",
              flexWrap: "wrap"
            }}
          >
            <h3
              style={{
                margin: 0,
                fontSize: "15.5px",
                fontWeight: 700,
                color: "#3f2417",
                display: "flex",
                alignItems: "center",
                gap: "8px"
              }}
            >
              <ChartBarIcon size={18} color="#8e573b" />
              Doanh thu theo thời gian
            </h3>

            <div className="hm-seg-group">
              {[
                { key: "7d", label: "7 ngày" },
                { key: "30d", label: "30 ngày" },
                { key: "12m", label: "12 tháng" }
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setPeriod(opt.key)}
                  className={`hm-seg-btn${period === opt.key ? " active" : ""}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
            <RevenueAreaChart
              labels={activeSeries.labels}
              values={activeSeries.values}
              unit={activeSeries.unit}
            />
          </div>
        </div>

        {/* Category Donut Chart */}
        <div
          className="mt-card"
          style={{
            display: "flex",
            flexDirection: "column",
            position: "relative",
            overflow: "hidden"
          }}
        >
          <h3
            style={{
              margin: "0 0 14px 0",
              fontSize: "15.5px",
              fontWeight: 700,
              color: "#3f2417",
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}
          >
            <PieChartIcon size={18} color="#8e573b" />
            Tỷ lệ danh mục
          </h3>

          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              flexWrap: "wrap"
            }}
          >
            <CategoryDonutChart slices={categorySlices} />

            <div style={{ display: "flex", flexDirection: "column", gap: "11px", flex: 1, minWidth: "120px" }}>
              {categorySlices.map((item) => (
                <div
                  key={item.name}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px",
                    fontSize: "12.5px"
                  }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "7px", color: "#5e4030", fontWeight: 500 }}>
                    <span
                      style={{
                        width: "8px",
                        height: "8px",
                        borderRadius: "50%",
                        background: item.color,
                        flexShrink: 0
                      }}
                    />
                    {item.name}
                  </span>
                  <strong style={{ color: "#3f2417", fontWeight: 700 }}>{item.percent}%</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="mt-card" style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "14px"
            }}
          >
            <h3 style={{ margin: 0, fontSize: "15.5px", fontWeight: 700, color: "#3f2417" }}>
              Đơn hàng gần đây
            </h3>
            <Link
              to="/admin/orders"
              style={{
                color: "#8e573b",
                textDecoration: "none",
                fontSize: "12.5px",
                fontWeight: 600
              }}
            >
              Xem tất cả →
            </Link>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px", flex: 1 }}>
            {recentOrders.map((order) => {
              const badge = STATUS_BADGE[order.status] || STATUS_BADGE.PENDING;
              return (
                <div
                  key={order.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "10px",
                    padding: "8px 10px",
                    borderRadius: "14px",
                    background: "#fdf8f3",
                    border: "1px solid #f4e8dd"
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                    <img
                      src={order.thumb}
                      alt={order.orderCode}
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "10px",
                        objectFit: "cover",
                        background: "#fbf2e9",
                        flexShrink: 0
                      }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: "12.5px",
                          color: "#3f2417",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis"
                        }}
                      >
                        {order.orderCode}
                      </div>
                      <div style={{ fontSize: "11.5px", color: "#967a6a", marginTop: "2px" }}>
                        {order.timeLabel} • {order.totalAmount.toLocaleString("vi-VN")}đ
                      </div>
                    </div>
                  </div>

                  <span
                    style={{
                      background: badge.bg,
                      color: badge.color,
                      padding: "4px 10px",
                      borderRadius: "999px",
                      fontSize: "11px",
                      fontWeight: 700,
                      whiteSpace: "nowrap"
                    }}
                  >
                    {badge.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom 2-Column Row: Best Sellers + BoBa Milk Tea Promo Card */}
      <div className="hm-bottom-grid">
        {/* Best Sellers */}
        <div className="mt-card">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "14px"
            }}
          >
            <h3
              style={{
                margin: 0,
                fontSize: "15.5px",
                fontWeight: 700,
                color: "#3f2417",
                display: "flex",
                alignItems: "center",
                gap: "8px"
              }}
            >
              <StarIcon size={18} color="#f5b841" />
              Sản phẩm bán chạy
            </h3>

            <Link
              to="/admin/products"
              style={{
                color: "#8e573b",
                textDecoration: "none",
                fontSize: "12.5px",
                fontWeight: 600
              }}
            >
              Xem thêm →
            </Link>
          </div>

          <div className="hm-bestseller-grid">
            {bestSellers.map((drink) => (
              <Link key={drink.id} to="/admin/products" className="hm-drink-card">
                <div className="hm-drink-thumb">
                  <img
                    src={drink.image}
                    alt={drink.name}
                    onError={(e) => {
                      e.currentTarget.src = "/images/boba-cup.jpg";
                    }}
                  />
                </div>
                <div
                  style={{
                    fontSize: "12.5px",
                    fontWeight: 700,
                    color: "#3f2417",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis"
                  }}
                  title={drink.name}
                >
                  {drink.name}
                </div>
                <div style={{ fontSize: "11.5px", color: "#987c6c", marginTop: "2px", fontWeight: 500 }}>
                  {drink.sold}
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Brand Promo Banner Card */}
        <div
          className="hm-promo-card"
          style={{
            backgroundImage: `linear-gradient(95deg, rgba(139, 86, 56, 0.94) 0%, rgba(168, 111, 74, 0.78) 54%, rgba(196, 142, 101, 0.14) 100%), url('/images/boba-promo.jpg')`
          }}
        >
          <div style={{ maxWidth: "66%", zIndex: 2 }}>
            <div className="hm-promo-script">BoBa Milk Tea</div>
            <p
              style={{
                margin: "6px 0 18px 0",
                fontSize: "13px",
                color: "rgba(255, 248, 240, 0.95)",
                fontWeight: 500
              }}
            >
              Ngọt ngào trong từng ly trà ♥
            </p>
            <Link
              to="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "9px 18px",
                borderRadius: "999px",
                background: "#fcebd8",
                color: "#522f1d",
                textDecoration: "none",
                fontSize: "12.5px",
                fontWeight: 700,
                boxShadow: "0 4px 14px rgba(56, 28, 12, 0.22)"
              }}
            >
              Khám phá ngay →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function KpiCard({ icon, iconBg, title, value, trend, actionLink, waveColor }) {
  return (
    <div className="mt-kpi-card">
      <div className="mt-kpi-icon" style={{ background: iconBg }}>
        {icon}
      </div>

      <div style={{ flex: 1, minWidth: 0, zIndex: 2 }}>
        <div style={{ fontSize: "12.5px", color: "#8c6f5e", fontWeight: 500 }}>{title}</div>
        <div
          style={{
            fontSize: "22px",
            fontWeight: 800,
            color: "#3f2417",
            margin: "4px 0 6px",
            letterSpacing: "-0.02em",
            whiteSpace: "nowrap"
          }}
        >
          {value}
        </div>
        {trend && (
          <div style={{ fontSize: "12px", color: "#2d8a4e", fontWeight: 700 }}>{trend}</div>
        )}
        {actionLink && (
          <Link
            to={actionLink.to}
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "4px 11px",
              borderRadius: "999px",
              background: "#faf0e6",
              border: "1px solid #ecd8c5",
              color: "#6b432e",
              textDecoration: "none",
              fontSize: "11.5px",
              fontWeight: 600
            }}
          >
            {actionLink.label}
          </Link>
        )}
      </div>

      {/* Subtle warm wave decoration */}
      <svg className="hm-kpi-wave" viewBox="0 0 120 46" preserveAspectRatio="none">
        <defs>
          <linearGradient id={`wave-${title.replace(/\s+/g, "")}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={waveColor} stopOpacity="0.6" />
            <stop offset="100%" stopColor={waveColor} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path
          d="M 0 38 C 22 36, 32 22, 54 26 C 72 29, 86 10, 120 14 L 120 46 L 0 46 Z"
          fill={`url(#wave-${title.replace(/\s+/g, "")})`}
        />
        <path
          d="M 0 38 C 22 36, 32 22, 54 26 C 72 29, 86 10, 120 14"
          fill="none"
          stroke={waveColor}
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}

function RevenueAreaChart({ labels, values, unit }) {
  const maxVal = Math.max(...values, 1);
  const topScale = Math.ceil((maxVal * 1.15) / 5) * 5 || 15;
  const peakIdx = values.reduce((best, cur, i) => (cur > values[best] ? i : best), 0);
  const [activeIdx, setActiveIdx] = useState(peakIdx);

  useEffect(() => {
    setActiveIdx(peakIdx);
  }, [peakIdx, values]);

  const w = 540;
  const h = 215;
  const padL = 42;
  const padR = 18;
  const padT = 36;
  const padB = 30;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const pts = values.map((v, i) => {
    const x = padL + (i / Math.max(values.length - 1, 1)) * plotW;
    const y = padT + plotH - (v / topScale) * plotH;
    return { x, y, v };
  });

  const activePt = pts[activeIdx] || pts[peakIdx];

  let linePath = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const cx = (pts[i].x + pts[i + 1].x) / 2;
    linePath += ` C ${cx} ${pts[i].y}, ${cx} ${pts[i + 1].y}, ${pts[i + 1].x} ${pts[i + 1].y}`;
  }
  const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${padT + plotH} L ${pts[0].x} ${padT + plotH} Z`;

  const yTicks = [0, 0.333, 0.666, 1];

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: "100%", height: "auto", display: "block" }}>
      <defs>
        <linearGradient id="hmAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b5744e" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#f5d8bf" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {yTicks.map((ratio, idx) => {
        const y = padT + plotH * (1 - ratio);
        const tickVal = Math.round(topScale * ratio);
        return (
          <g key={idx}>
            <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#f3e6db" strokeWidth="1" />
            <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10.5" fill="#9a7f70" fontWeight="500">
              {tickVal}
              {unit}
            </text>
          </g>
        );
      })}

      {/* Vertical guide line at selected point */}
      <line
        x1={activePt.x}
        y1={activePt.y}
        x2={activePt.x}
        y2={padT + plotH}
        stroke="#dfbda3"
        strokeWidth="1"
        strokeDasharray="3 3"
      />

      <path d={areaPath} fill="url(#hmAreaGrad)" />
      <path d={linePath} fill="none" stroke="#9b5e3f" strokeWidth="2.6" strokeLinecap="round" />

      {pts.map((p, i) => (
        <g
          key={i}
          style={{ cursor: "pointer" }}
          onMouseEnter={() => setActiveIdx(i)}
          onClick={() => setActiveIdx(i)}
        >
          <circle cx={p.x} cy={p.y} r="12" fill="transparent" />
          <circle
            cx={p.x}
            cy={p.y}
            r={i === activeIdx ? 5.2 : 3.8}
            fill={i === activeIdx ? "#9b5e3f" : "#ffffff"}
            stroke="#9b5e3f"
            strokeWidth="2.2"
          />
          <text
            x={p.x}
            y={h - 8}
            textAnchor="middle"
            fontSize="11"
            fill={i === activeIdx ? "#3f2417" : "#967a6a"}
            fontWeight={i === activeIdx ? "700" : "500"}
          >
            {labels[i]}
          </text>
        </g>
      ))}

      {/* Caramel Tooltip Pill */}
      <g
        transform={`translate(${Math.min(Math.max(activePt.x - 42, padL), w - 98)}, ${Math.max(
          activePt.y - 34,
          4
        )})`}
      >
        <rect width="84" height="24" rx="12" fill="#9b5e3f" />
        <text x="42" y="16" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">
          {activePt.v.toFixed(1)}
          {unit} đ
        </text>
      </g>
    </svg>
  );
}

function CategoryDonutChart({ slices }) {
  const size = 148;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = slices.reduce((sum, s) => sum + s.percent, 0) || 100;
  const lead = slices[0] || { name: "Trà sữa", percent: 68 };

  let offset = 0;

  return (
    <div style={{ position: "relative", width: `${size}px`, height: `${size}px`, flexShrink: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)" }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#f6eadf"
          strokeWidth={strokeWidth}
        />
        {slices.map((slice) => {
          const dash = (slice.percent / total) * circumference;
          const dashArray = `${Math.max(dash - 2, 0)} ${circumference}`;
          const dashOffset = -offset;
          offset += dash;
          return (
            <circle
              key={slice.name}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={slice.color}
              strokeWidth={strokeWidth}
              strokeDasharray={dashArray}
              strokeDashoffset={dashOffset}
              strokeLinecap="butt"
            />
          );
        })}
      </svg>

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          pointerEvents: "none"
        }}
      >
        <div style={{ fontSize: "21px", fontWeight: 800, color: "#3f2417", lineHeight: 1.1 }}>
          {lead.percent}%
        </div>
        <div style={{ fontSize: "11.5px", color: "#8c6f5e", fontWeight: 600, marginTop: "2px", maxWidth: "78px" }}>
          {lead.name}
        </div>
      </div>
    </div>
  );
}

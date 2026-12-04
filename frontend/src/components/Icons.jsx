import React from "react";

const baseProps = (size = 18, color = "currentColor") => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: color,
  strokeWidth: "1.9",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  style: { flexShrink: 0, display: "block" }
});

export const HomeIcon = ({ size = 18, color = "currentColor" }) => (
  <svg {...baseProps(size, color)} fill={color} stroke="none">
    <path d="M12 3.2 3 10.5v9.3a1 1 0 0 0 1 1h5.5v-6h5v6H20a1 1 0 0 0 1-1v-9.3L12 3.2Z" />
  </svg>
);

export const BagIcon = ({ size = 18, color = "currentColor" }) => (
  <svg {...baseProps(size, color)}>
    <rect x="4" y="4" width="16" height="16" rx="2.5" />
    <path d="M8 9h8M8 13h8M8 17h5" />
  </svg>
);

export const ReceiptIcon = ({ size = 20, color = "currentColor" }) => (
  <svg {...baseProps(size, color)}>
    <path d="M6 3h12a1 1 0 0 1 1 1v17l-2.5-1.5L14 21l-2-1.5L10 21l-2.5-1.5L5 21V4a1 1 0 0 1 1-1Z" />
    <path d="M9 8h6M9 12h6M9 16h4" />
  </svg>
);

export const CupIcon = ({ size = 18, color = "currentColor" }) => (
  <svg {...baseProps(size, color)}>
    <path d="M7 8h10l-1.2 12a1.5 1.5 0 0 1-1.5 1.3H9.7a1.5 1.5 0 0 1-1.5-1.3L7 8Z" />
    <path d="M6 8h12" />
    <path d="M9 8a3 3 0 0 1 6 0" />
    <path d="M13 5l1.5-3" />
    <circle cx="10.5" cy="17.5" r="0.9" fill={color} />
    <circle cx="13.5" cy="17.5" r="0.9" fill={color} />
    <circle cx="12" cy="15.2" r="0.9" fill={color} />
  </svg>
);

export const FolderIcon = ({ size = 18, color = "currentColor" }) => (
  <svg {...baseProps(size, color)}>
    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
  </svg>
);

export const CubeIcon = ({ size = 18, color = "currentColor" }) => (
  <svg {...baseProps(size, color)}>
    <path d="M12 2.8 4 7.2v9.6l8 4.4 8-4.4V7.2l-8-4.4Z" />
    <path d="M12 12v9.2M4 7.2 12 12l8-4.8" />
  </svg>
);

export const FlaskIcon = ({ size = 18, color = "currentColor" }) => (
  <svg {...baseProps(size, color)}>
    <path d="M9 3h6M10 3v5.5L5.2 17a2.5 2.5 0 0 0 2.2 3.7h9.2a2.5 2.5 0 0 0 2.2-3.7L14 8.5V3" />
    <path d="M7.5 15h9" />
  </svg>
);

export const ChefIcon = ({ size = 18, color = "currentColor" }) => (
  <svg {...baseProps(size, color)}>
    <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 9.18 0A4 4 0 0 1 18 13.87V20H6v-6.13Z" />
    <path d="M6 17h12" />
  </svg>
);

export const TruckIcon = ({ size = 18, color = "currentColor" }) => (
  <svg {...baseProps(size, color)}>
    <path d="M3 6h11v10H3zM14 9h4l3 3v4h-7V9z" />
    <circle cx="7.5" cy="18" r="2" />
    <circle cx="17.5" cy="18" r="2" />
  </svg>
);

export const StoreIcon = ({ size = 18, color = "currentColor" }) => (
  <svg {...baseProps(size, color)}>
    <path d="M3 9l1.5-5h15L21 9" />
    <path d="M4 9v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9" />
    <path d="M9 20v-6h6v6" />
  </svg>
);

export const UsersIcon = ({ size = 18, color = "currentColor" }) => (
  <svg {...baseProps(size, color)}>
    <circle cx="9" cy="8" r="3.2" />
    <path d="M3 19a6 6 0 0 1 12 0" />
    <circle cx="16.5" cy="9" r="2.5" />
    <path d="M16 14a4.5 4.5 0 0 1 5 5" />
  </svg>
);

export const GiftIcon = ({ size = 18, color = "currentColor" }) => (
  <svg {...baseProps(size, color)}>
    <rect x="3" y="8" width="18" height="4" rx="1" />
    <path d="M12 8v13M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
    <path d="M12 8H8.5a2.2 2.2 0 1 1 0-4.4C11 3.6 12 8 12 8Z" />
    <path d="M12 8h3.5a2.2 2.2 0 1 0 0-4.4C13 3.6 12 8 12 8Z" />
  </svg>
);

export const GearIcon = ({ size = 18, color = "currentColor" }) => (
  <svg {...baseProps(size, color)}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
  </svg>
);

export const LogoutIcon = ({ size = 18, color = "currentColor" }) => (
  <svg {...baseProps(size, color)}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <path d="M16 17l5-5-5-5M21 12H9" />
  </svg>
);

export const CartIcon = ({ size = 22, color = "white" }) => (
  <svg {...baseProps(size, color)}>
    <circle cx="9" cy="20" r="1.5" fill={color} />
    <circle cx="18" cy="20" r="1.5" fill={color} />
    <path d="M2 3h3l2.4 12.2a1.5 1.5 0 0 0 1.5 1.2h8.8a1.5 1.5 0 0 0 1.5-1.2L21 7H6" />
  </svg>
);

export const DollarIcon = ({ size = 22, color = "white" }) => (
  <svg {...baseProps(size, color)}>
    <path d="M12 2v20M17 6.5c0-1.9-2.2-3.5-5-3.5s-5 1.6-5 3.5 2.2 3.5 5 3.5 5 1.6 5 3.5-2.2 3.5-5 3.5-5-1.6-5-3.5" />
  </svg>
);

export const BellIcon = ({ size = 20, color = "#5C3A28" }) => (
  <svg {...baseProps(size, color)}>
    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);

export const ChartBarIcon = ({ size = 18, color = "#8E573B" }) => (
  <svg {...baseProps(size, color)}>
    <path d="M4 20h16M7 16v-5M12 16V7M17 16v-8" />
  </svg>
);

export const PieChartIcon = ({ size = 18, color = "#8E573B" }) => (
  <svg {...baseProps(size, color)}>
    <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
    <path d="M22 12A10 10 0 0 0 12 2v10z" fill={color} fillOpacity="0.25" />
  </svg>
);

export const ListIcon = ({ size = 18, color = "#8E573B" }) => (
  <svg {...baseProps(size, color)}>
    <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
  </svg>
);

export const SearchIcon = ({ size = 16, color = "#8D7263" }) => (
  <svg {...baseProps(size, color)}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.8-3.8" />
  </svg>
);

export const MaximizeIcon = ({ size = 18, color = "#5C3A28" }) => (
  <svg {...baseProps(size, color)}>
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
  </svg>
);

export const SunIcon = ({ size = 19, color = "#5C3A28" }) => (
  <svg {...baseProps(size, color)}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2.2M12 19.8V22M4.93 4.93l1.55 1.55M17.52 17.52l1.55 1.55M2 12h2.2M19.8 12H22M4.93 19.07l1.55-1.55M17.52 6.48l1.55-1.55" />
  </svg>
);

export const CalendarIcon = ({ size = 16, color = "#6F4E3E" }) => (
  <svg {...baseProps(size, color)}>
    <rect x="3" y="4" width="18" height="17" rx="2.5" />
    <path d="M8 2v4M16 2v4M3 10h18" />
  </svg>
);

export const ChevronDownIcon = ({ size = 15, color = "currentColor" }) => (
  <svg {...baseProps(size, color)}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export const StarIcon = ({ size = 18, color = "#F4B740" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} stroke="none" style={{ flexShrink: 0, display: "block" }}>
    <path d="m12 2.4 2.9 5.88 6.5.94-4.7 4.58 1.11 6.47L12 17.2l-5.81 3.07 1.11-6.47-4.7-4.58 6.5-.94L12 2.4Z" />
  </svg>
);

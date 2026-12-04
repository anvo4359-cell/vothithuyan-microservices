import React from "react";
import { Routes, Route } from "react-router-dom";
import ClientLayout from "../layouts/ClientLayout";
import AdminLayout from "../layouts/AdminLayout";

// Client Pages
import HomePage from "../pages/client/HomePage";
import ProductListPage from "../pages/client/ProductListPage";
import ProductDetailPage from "../pages/client/ProductDetailPage";
import OrderTrackingPage from "../pages/client/OrderTrackingPage";
import OrderSuccessPage from "../pages/client/OrderSuccessPage";

// Admin Pages (Đủ 8 nhóm chức năng theo file báo cáo)
import DashboardPage from "../pages/admin/DashboardPage";
import CategoryManagePage from "../pages/admin/CategoryManagePage";
import ProductManagePage from "../pages/admin/ProductManagePage";
import ToppingManagePage from "../pages/admin/ToppingManagePage";
import RecipeManagePage from "../pages/admin/RecipeManagePage";
import OrderManagePage from "../pages/admin/OrderManagePage";
import KitchenKdsPage from "../pages/admin/KitchenKdsPage";
import DeliveryManagePage from "../pages/admin/DeliveryManagePage";
import BranchManagePage from "../pages/admin/BranchManagePage";
import EmployeeManagePage from "../pages/admin/EmployeeManagePage";
import EquipmentManagePage from "../pages/admin/EquipmentManagePage";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Route Client */}
      <Route path="/" element={<ClientLayout />}>
        <Route index element={<HomePage />} />
        <Route path="products" element={<ProductListPage />} />
        <Route path="products/:id" element={<ProductDetailPage />} />
        <Route path="orders" element={<OrderTrackingPage />} />
        <Route path="order-success" element={<OrderSuccessPage />} />
      </Route>

      {/* Route Admin */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="categories" element={<CategoryManagePage />} />
        <Route path="products" element={<ProductManagePage />} />
        <Route path="toppings" element={<ToppingManagePage />} />
        <Route path="recipes" element={<RecipeManagePage />} />
        <Route path="orders" element={<OrderManagePage />} />
        <Route path="kitchen" element={<KitchenKdsPage />} />
        <Route path="deliveries" element={<DeliveryManagePage />} />
        <Route path="branches" element={<BranchManagePage />} />
        <Route path="employees" element={<EmployeeManagePage />} />
        <Route path="equipments" element={<EquipmentManagePage />} />
      </Route>
    </Routes>
  );
}

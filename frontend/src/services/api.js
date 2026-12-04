import axios from "axios";

// Service 1: Menu & Recipe Service (Port 8081 - MySQL)
export const productApi = axios.create({
  baseURL: import.meta.env.VITE_PRODUCT_API_URL || "http://localhost:8081/api",
  timeout: 10000
});

// Service 2: Order Service (Port 8082 - MongoDB)
export const orderApi = axios.create({
  baseURL: import.meta.env.VITE_ORDER_API_URL || "http://localhost:8082/api",
  timeout: 10000
});

// Service 3: Kitchen Service - KDS (Port 8083 - MySQL)
export const kitchenApi = axios.create({
  baseURL: import.meta.env.VITE_KITCHEN_API_URL || "http://localhost:8083/api",
  timeout: 10000
});

// Service 4: Employee Service (Port 8084 - MySQL)
export const employeeApi = axios.create({
  baseURL: import.meta.env.VITE_EMPLOYEE_API_URL || "http://localhost:8084/api",
  timeout: 10000
});

// Service 5: Delivery Service (Port 8085 - MySQL)
export const deliveryApi = axios.create({
  baseURL: import.meta.env.VITE_DELIVERY_API_URL || "http://localhost:8085/api",
  timeout: 10000
});

// Service 6: Branch & Equipment Service (Port 8086 - MySQL)
export const branchApi = axios.create({
  baseURL: import.meta.env.VITE_BRANCH_API_URL || "http://localhost:8086/api",
  timeout: 10000
});

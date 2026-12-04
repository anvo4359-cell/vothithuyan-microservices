import { employeeApi } from "./api";

export const employeeService = {
  getAll: async (params) => (await employeeApi.get("/employees", { params })).data,
  create: async (data) => (await employeeApi.post("/employees", data)).data,
  update: async (id, data) => (await employeeApi.put(`/employees/${id}`, data)).data,
  remove: async (id) => { await employeeApi.delete(`/employees/${id}`); }
};

export const shiftService = {
  getAll: async (params) => (await employeeApi.get("/shifts", { params })).data,
  create: async (data) => (await employeeApi.post("/shifts", data)).data,
  checkIn: async (id) => (await employeeApi.post(`/shifts/${id}/check-in`)).data,
  checkOut: async (id) => (await employeeApi.post(`/shifts/${id}/check-out`)).data,
  remove: async (id) => { await employeeApi.delete(`/shifts/${id}`); }
};

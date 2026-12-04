import { branchApi } from "./api";

export const branchService = {
  getAll: async (params) => (await branchApi.get("/branches", { params })).data,
  getById: async (id) => (await branchApi.get(`/branches/${id}`)).data,
  create: async (data) => (await branchApi.post("/branches", data)).data,
  update: async (id, data) => (await branchApi.put(`/branches/${id}`, data)).data,
  remove: async (id) => { await branchApi.delete(`/branches/${id}`); }
};

export const equipmentService = {
  getAll: async (params) => (await branchApi.get("/equipments", { params })).data,
  create: async (data) => (await branchApi.post("/equipments", data)).data,
  updateStatus: async (id, status) => (await branchApi.patch(`/equipments/${id}/status`, { status })).data,
  recordMaintenance: async (id, body) => (await branchApi.post(`/equipments/${id}/maintenance`, body)).data,
  remove: async (id) => { await branchApi.delete(`/equipments/${id}`); }
};

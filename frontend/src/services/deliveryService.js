import { deliveryApi } from "./api";

export const deliveryService = {
  getAll: async (params) => (await deliveryApi.get("/deliveries", { params })).data,
  create: async (data) => (await deliveryApi.post("/deliveries", data)).data,
  update: async (id, data) => (await deliveryApi.put(`/deliveries/${id}`, data)).data,
  updateStatus: async (id, payload) => (await deliveryApi.patch(`/deliveries/${id}/status`, payload)).data,
  remove: async (id) => { await deliveryApi.delete(`/deliveries/${id}`); }
};

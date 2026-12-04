import { kitchenApi } from "./api";

export const kitchenService = {
  getAll: async (params) => (await kitchenApi.get("/kitchen/tickets", { params })).data,
  create: async (data) => (await kitchenApi.post("/kitchen/tickets", data)).data,
  updateStatus: async (id, status) => (await kitchenApi.patch(`/kitchen/tickets/${id}/status`, { status })).data,
  remove: async (id) => { await kitchenApi.delete(`/kitchen/tickets/${id}`); }
};

import { productApi } from "./api";

export const recipeService = {
  getAll: async (params) => {
    const response = await productApi.get("/recipes", { params });
    return response.data;
  },
  getByProductId: async (productId) => {
    const response = await productApi.get("/recipes", { params: { productId } });
    return response.data;
  },
  getById: async (id) => {
    const response = await productApi.get(`/recipes/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await productApi.post("/recipes", data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await productApi.put(`/recipes/${id}`, data);
    return response.data;
  },
  remove: async (id) => {
    await productApi.delete(`/recipes/${id}`);
  }
};

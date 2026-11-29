import axiosClient, {
  getResponseData,
  normalizeResource,
} from "../../api/axiosClient";

/* ============================================================
   GET ACTIVE CATEGORIES

   Used by Transactions / Budgets / Savings forms.
============================================================ */

export const getCategories = async () => {
  const response = await axiosClient.get("/categories");
  return getResponseData(response).map(normalizeResource);
};

/* ============================================================
   GET ALL CATEGORIES

   Used by Admin Category Management.
============================================================ */

export const getAllCategories =
  async () => {
    const response = await axiosClient.get("/categories/management");
    return getResponseData(response).map(normalizeResource);
  };

/* ============================================================
   CREATE CATEGORY
============================================================ */

export const createCategory =
  async (categoryData) => {
    const response =
      await axiosClient.post(
        "/categories",
        categoryData
      );

    return normalizeResource(getResponseData(response));
  };

/* ============================================================
   UPDATE CATEGORY
============================================================ */

export const updateCategory =
  async (
    categoryId,
    categoryData
  ) => {
    const response = await axiosClient.put(
      `/categories/${categoryId}`,
      categoryData,
    );

    return normalizeResource(getResponseData(response));
  };

export const deleteCategory = async (categoryId) => {
  await axiosClient.delete(`/categories/${categoryId}`);
  return categoryId;
};
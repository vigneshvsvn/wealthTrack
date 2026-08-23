import axiosClient from "../../api/axiosClient";

/* ============================================================
   GET ACTIVE CATEGORIES

   Used by Transactions / Budgets / Savings forms.
============================================================ */

export const getCategories = async () => {
  const response = await axiosClient.get(
    "/categories"
  );

  return response.data.filter(
    (category) =>
      category.isActive === true
  );
};

/* ============================================================
   GET ALL CATEGORIES

   Used by Admin Category Management.
============================================================ */

export const getAllCategories =
  async () => {
    const response =
      await axiosClient.get(
        "/categories"
      );

    return response.data;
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

    return response.data;
  };

/* ============================================================
   UPDATE CATEGORY
============================================================ */

export const updateCategory =
  async (
    categoryId,
    categoryData
  ) => {
    const response =
      await axiosClient.patch(
        `/categories/${categoryId}`,
        categoryData
      );

    return response.data;
  };
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  FiAlertTriangle,
  FiCheck,
  FiEdit2,
  FiPlus,
  FiSearch,
  FiTag,
  FiToggleLeft,
  FiToggleRight,
  FiX,
} from "react-icons/fi";

import {
  getAllCategories,
  createCategory,
  updateCategory,
} from "../../features/transactions/categoryService";

/* ============================================================
   HELPERS
============================================================ */

const EMPTY_FORM = {
  name: "",
  type: "EXPENSE",
  icon: "🏷️",
  isActive: true,
};

const CATEGORY_TYPES = [
  "INCOME",
  "EXPENSE",
  "SAVINGS",
];

/* ============================================================
   COMPONENT
============================================================ */

const AdminCategoryManagement = () => {
  /* ============================================================
     DATA
  ============================================================ */

  const [categories, setCategories] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [operationLoading, setOperationLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  /* ============================================================
     FILTERS
  ============================================================ */

  const [search, setSearch] =
    useState("");

  const [typeFilter, setTypeFilter] =
    useState("ALL");

  const [statusFilter, setStatusFilter] =
    useState("ALL");

  /* ============================================================
     MODAL
  ============================================================ */

  const [showModal, setShowModal] =
    useState(false);

  const [editingCategory, setEditingCategory] =
    useState(null);

  const [formData, setFormData] =
    useState({
      ...EMPTY_FORM,
    });

  /* ============================================================
     LOAD
  ============================================================ */

  const loadCategories =
    async () => {
      try {
        setLoading(true);
        setError("");

        const data =
          await getAllCategories();

        setCategories(
          Array.isArray(data)
            ? data
            : []
        );
      } catch (err) {
        console.error(
          "Unable to load categories:",
          err
        );

        setError(
          err?.response?.data
            ?.message ||
            err?.message ||
            "Unable to load categories."
        );
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    loadCategories();
  }, []);

  /* ============================================================
     STATISTICS
  ============================================================ */

  const totalCategories =
    categories.length;

  const activeCategories =
    categories.filter(
      (category) =>
        category.isActive ===
        true
    ).length;

  const inactiveCategories =
    categories.filter(
      (category) =>
        category.isActive !==
        true
    ).length;

  /* ============================================================
     FILTERED CATEGORIES
  ============================================================ */

  const filteredCategories =
    useMemo(() => {
      const searchTerm =
        search
          .trim()
          .toLowerCase();

      return categories.filter(
        (category) => {
          const matchesSearch =
            !searchTerm ||
            String(
              category.name || ""
            )
              .toLowerCase()
              .includes(
                searchTerm
              ) ||
            String(
              category.id || ""
            )
              .toLowerCase()
              .includes(
                searchTerm
              );

          const matchesType =
            typeFilter ===
              "ALL" ||
            category.type ===
              typeFilter;

          const matchesStatus =
            statusFilter ===
              "ALL" ||
            (statusFilter ===
              "ACTIVE" &&
              category.isActive ===
                true) ||
            (statusFilter ===
              "INACTIVE" &&
              category.isActive !==
                true);

          return (
            matchesSearch &&
            matchesType &&
            matchesStatus
          );
        }
      );
    }, [
      categories,
      search,
      typeFilter,
      statusFilter,
    ]);

  /* ============================================================
     OPEN CREATE
  ============================================================ */

  const openCreateModal = () => {
    setEditingCategory(null);

    setFormData({
      ...EMPTY_FORM,
    });

    setError("");
    setShowModal(true);
  };

  /* ============================================================
     OPEN EDIT
  ============================================================ */

  const openEditModal = (
    category
  ) => {
    setEditingCategory(
      category
    );

    setFormData({
      name:
        category.name || "",
      type:
        category.type ||
        "EXPENSE",
      icon:
        category.icon ||
        "🏷️",
      isActive:
        category.isActive ===
        true,
    });

    setError("");
    setShowModal(true);
  };

  /* ============================================================
     CLOSE MODAL
  ============================================================ */

  const closeModal = () => {
    if (operationLoading) {
      return;
    }

    setShowModal(false);
    setEditingCategory(null);
    setFormData({
      ...EMPTY_FORM,
    });
  };

  /* ============================================================
     FORM CHANGE
  ============================================================ */

  const handleChange = (
    event
  ) => {
    const {
      name,
      value,
    } = event.target;

    setFormData(
      (current) => ({
        ...current,
        [name]: value,
      })
    );

    setError("");
  };

  /* ============================================================
     SUBMIT
  ============================================================ */

  const handleSubmit =
    async (event) => {
      event.preventDefault();

      const name =
        formData.name.trim();

      if (!name) {
        setError(
          "Category name is required."
        );
        return;
      }

      if (
        !CATEGORY_TYPES.includes(
          formData.type
        )
      ) {
        setError(
          "Please select a valid category type."
        );
        return;
      }

      try {
        setOperationLoading(
          true
        );
        setError("");

        if (
          editingCategory
        ) {
          const updatedCategory =
            await updateCategory(
              editingCategory.id,
              {
                name,
                type:
                  formData.type,
                icon:
                  formData.icon ||
                  "🏷️",
                isActive:
                  formData.isActive,
              }
            );

          setCategories(
            (current) =>
              current.map(
                (category) =>
                  category.id ===
                  editingCategory.id
                    ? updatedCategory
                    : category
              )
          );
        } else {
          const newCategory =
            await createCategory({
              id: `CAT-${Date.now()}`,
              name,
              type:
                formData.type,
              icon:
                formData.icon ||
                "🏷️",
              isActive: true,
            });

          setCategories(
            (current) => [
              ...current,
              newCategory,
            ]
          );
        }

        closeModal();
      } catch (err) {
        console.error(
          "Category save failed:",
          err
        );

        setError(
          err?.response?.data
            ?.message ||
            err?.message ||
            "Unable to save category."
        );
      } finally {
        setOperationLoading(
          false
        );
      }
    };

  /* ============================================================
     TOGGLE ACTIVE STATUS
  ============================================================ */

  const handleToggleStatus =
    async (category) => {
      const newStatus =
        category.isActive !==
        true;

      const actionText =
        newStatus
          ? "activate"
          : "deactivate";

      const confirmed =
        window.confirm(
          `Are you sure you want to ${actionText} "${category.name}"?`
        );

      if (!confirmed) {
        return;
      }

      try {
        setOperationLoading(
          true
        );
        setError("");

        const updatedCategory =
          await updateCategory(
            category.id,
            {
              isActive:
                newStatus,
            }
          );

        setCategories(
          (current) =>
            current.map(
              (item) =>
                item.id ===
                category.id
                  ? updatedCategory
                  : item
            )
        );
      } catch (err) {
        console.error(
          "Category status update failed:",
          err
        );

        setError(
          err?.response?.data
            ?.message ||
            err?.message ||
            "Unable to update category status."
        );
      } finally {
        setOperationLoading(
          false
        );
      }
    };

  /* ============================================================
     LOADING
  ============================================================ */

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-10 text-center text-sm text-slate-500">
        Loading categories...
      </div>
    );
  }

  /* ============================================================
     RENDER
  ============================================================ */

  return (
    <>
      <div className="space-y-6">

        {/* ======================================================
            SUMMARY
        ====================================================== */}

        <section className="grid gap-4 sm:grid-cols-3">

          <CategoryStatCard
            title="Total Categories"
            value={
              totalCategories
            }
            icon={<FiTag />}
          />

          <CategoryStatCard
            title="Active"
            value={
              activeCategories
            }
            icon={
              <FiToggleRight />
            }
            valueClass="text-emerald-400"
            iconClass="bg-emerald-950/60 text-emerald-400"
          />

          <CategoryStatCard
            title="Inactive"
            value={
              inactiveCategories
            }
            icon={
              <FiToggleLeft />
            }
            valueClass={
              inactiveCategories >
              0
                ? "text-red-400"
                : "text-white"
            }
            iconClass="bg-red-950/50 text-red-400"
          />

        </section>

        {/* ======================================================
            ERROR
        ====================================================== */}

        {error && (
          <div className="flex items-start justify-between gap-4 rounded-xl border border-red-900/50 bg-red-950/20 px-4 py-3 text-sm text-red-300">

            <div className="flex items-start gap-3">

              <FiAlertTriangle className="mt-0.5 shrink-0" />

              <span>
                {error}
              </span>

            </div>

            <button
              type="button"
              onClick={() =>
                setError("")
              }
              className="rounded-lg p-1 hover:bg-red-950"
            >
              <FiX />
            </button>

          </div>
        )}

        {/* ======================================================
            CATEGORY MANAGEMENT
        ====================================================== */}

        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">

          {/* HEADER */}

          <div className="border-b border-slate-800 px-5 py-4">

            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

              <div>

                <h2 className="font-semibold text-white">
                  Category Management
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Manage categories used across WealthTrack.
                </p>

              </div>

              <div className="flex flex-col gap-2 sm:flex-row">

                {/* SEARCH */}

                <div className="relative">

                  <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />

                  <input
                    type="text"
                    value={search}
                    onChange={(
                      event
                    ) =>
                      setSearch(
                        event.target
                          .value
                      )
                    }
                    placeholder="Search categories..."
                    className="w-full rounded-xl border border-slate-700 bg-slate-800 py-2.5 pl-9 pr-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-emerald-500 sm:w-56"
                  />

                </div>

                {/* TYPE */}

                <select
                  value={
                    typeFilter
                  }
                  onChange={(
                    event
                  ) =>
                    setTypeFilter(
                      event.target
                        .value
                    )
                  }
                  className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                >
                  <option value="ALL">
                    All Types
                  </option>

                  <option value="INCOME">
                    Income
                  </option>

                  <option value="EXPENSE">
                    Expense
                  </option>

                  <option value="SAVINGS">
                    Savings
                  </option>
                </select>

                {/* STATUS */}

                <select
                  value={
                    statusFilter
                  }
                  onChange={(
                    event
                  ) =>
                    setStatusFilter(
                      event.target
                        .value
                    )
                  }
                  className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                >
                  <option value="ALL">
                    All Status
                  </option>

                  <option value="ACTIVE">
                    Active
                  </option>

                  <option value="INACTIVE">
                    Inactive
                  </option>
                </select>

                {/* ADD */}

                <button
                  type="button"
                  onClick={
                    openCreateModal
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
                >
                  <FiPlus />
                  Add Category
                </button>

              </div>

            </div>

          </div>

          {/* TABLE */}

          {filteredCategories.length ===
          0 ? (

            <div className="px-6 py-12 text-center">

              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-800 text-slate-500">
                <FiTag />
              </div>

              <h3 className="mt-4 text-sm font-semibold text-white">
                No categories found
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Try changing your search or filters.
              </p>

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full min-w-[850px]">

                <thead>

                  <tr className="border-b border-slate-800 text-left">

                    <th className="px-5 py-3 text-xs font-medium uppercase tracking-wide text-slate-600">
                      Category
                    </th>

                    <th className="px-5 py-3 text-xs font-medium uppercase tracking-wide text-slate-600">
                      ID
                    </th>

                    <th className="px-5 py-3 text-xs font-medium uppercase tracking-wide text-slate-600">
                      Type
                    </th>

                    <th className="px-5 py-3 text-xs font-medium uppercase tracking-wide text-slate-600">
                      Status
                    </th>

                    <th className="px-5 py-3 text-right text-xs font-medium uppercase tracking-wide text-slate-600">
                      Actions
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {filteredCategories.map(
                    (
                      category
                    ) => (

                      <tr
                        key={
                          category.id
                        }
                        className="border-b border-slate-800/70 hover:bg-slate-800/30"
                      >

                        {/* CATEGORY */}

                        <td className="px-5 py-4">

                          <div className="flex items-center gap-3">

                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-lg">
                              {
                                category.icon ||
                                "🏷️"
                              }
                            </div>

                            <p className="text-sm font-medium text-white">
                              {
                                category.name
                              }
                            </p>

                          </div>

                        </td>

                        {/* ID */}

                        <td className="px-5 py-4">

                          <span className="font-mono text-xs text-slate-500">
                            {
                              category.id
                            }
                          </span>

                        </td>

                        {/* TYPE */}

                        <td className="px-5 py-4">

                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                              category.type ===
                              "INCOME"
                                ? "bg-emerald-950/60 text-emerald-400"
                                : category.type ===
                                  "SAVINGS"
                                ? "bg-cyan-950/60 text-cyan-400"
                                : "bg-red-950/50 text-red-400"
                            }`}
                          >
                            {
                              category.type
                            }
                          </span>

                        </td>

                        {/* STATUS */}

                        <td className="px-5 py-4">

                          <button
                            type="button"
                            onClick={() =>
                              handleToggleStatus(
                                category
                              )
                            }
                            disabled={
                              operationLoading
                            }
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                              category.isActive ===
                              true
                                ? "bg-emerald-950/60 text-emerald-400 hover:bg-emerald-950"
                                : "bg-red-950/50 text-red-400 hover:bg-red-950"
                            } disabled:opacity-50`}
                          >

                            {category.isActive ===
                            true ? (
                              <>
                                <FiCheck />
                                ACTIVE
                              </>
                            ) : (
                              <>
                                <FiX />
                                INACTIVE
                              </>
                            )}

                          </button>

                        </td>

                        {/* ACTIONS */}

                        <td className="px-5 py-4">

                          <div className="flex justify-end">

                            <button
                              type="button"
                              onClick={() =>
                                openEditModal(
                                  category
                                )
                              }
                              disabled={
                                operationLoading
                              }
                              title="Edit category"
                              className="rounded-lg p-2 text-slate-500 hover:bg-slate-800 hover:text-white disabled:opacity-40"
                            >
                              <FiEdit2 />
                            </button>

                          </div>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </section>

      </div>

      {/* ======================================================
          CREATE / EDIT MODAL
      ====================================================== */}

      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              closeModal();
            }
          }}
        >

          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">

            {/* HEADER */}

            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">

              <div>

                <h2 className="text-lg font-semibold text-white">
                  {editingCategory
                    ? "Edit Category"
                    : "Add Category"}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Configure how this category is used in WealthTrack.
                </p>

              </div>

              <button
                type="button"
                onClick={
                  closeModal
                }
                disabled={
                  operationLoading
                }
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-800 hover:text-white"
              >
                <FiX />
              </button>

            </div>

            {/* FORM */}

            <form
              onSubmit={
                handleSubmit
              }
              className="space-y-4 p-5"
            >

              {/* NAME */}

              <div>

                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Category Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={
                    formData.name
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="Food"
                  required
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-emerald-500"
                />

              </div>

              {/* TYPE */}

              <div>

                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Type
                </label>

                <select
                  name="type"
                  value={
                    formData.type
                  }
                  onChange={
                    handleChange
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
                >
                  {CATEGORY_TYPES.map(
                    (type) => (
                      <option
                        key={type}
                        value={type}
                      >
                        {type}
                      </option>
                    )
                  )}
                </select>

              </div>

              {/* ICON */}

              <div>

                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Icon
                </label>

                <div className="flex gap-3">

                  <input
                    type="text"
                    name="icon"
                    value={
                      formData.icon
                    }
                    onChange={
                      handleChange
                    }
                    maxLength={4}
                    className="w-20 rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-center text-xl text-white outline-none focus:border-emerald-500"
                  />

                  <div className="flex flex-1 items-center rounded-xl bg-slate-950/50 px-4 text-sm text-slate-500">
                    Example: 🍔 🚗 🏠 💰
                  </div>

                </div>

              </div>

              {/* ACTIVE */}

              {editingCategory && (
                <label className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/40 p-4">

                  <input
                    type="checkbox"
                    name="isActive"
                    checked={
                      formData.isActive
                    }
                    onChange={(
                      event
                    ) =>
                      setFormData(
                        (current) => ({
                          ...current,
                          isActive:
                            event
                              .target
                              .checked,
                        })
                      )
                    }
                    className="h-4 w-4 accent-emerald-500"
                  />

                  <div>

                    <p className="text-sm font-medium text-white">
                      Active
                    </p>

                    <p className="text-xs text-slate-500">
                      Active categories are available for new financial entries.
                    </p>

                  </div>

                </label>
              )}

              {/* ACTIONS */}

              <div className="flex justify-end gap-3 border-t border-slate-800 pt-4">

                <button
                  type="button"
                  onClick={
                    closeModal
                  }
                  disabled={
                    operationLoading
                  }
                  className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    operationLoading
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                >
                  <FiCheck />

                  {operationLoading
                    ? "Saving..."
                    : editingCategory
                    ? "Save Changes"
                    : "Create Category"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </>
  );
};

/* ============================================================
   STAT CARD
============================================================ */

const CategoryStatCard = ({
  title,
  value,
  icon,
  iconClass = "bg-slate-800 text-slate-300",
  valueClass = "text-white",
}) => {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">

      <div className="flex items-start justify-between gap-4">

        <div>

          <p className="text-xs text-slate-500">
            {title}
          </p>

          <p
            className={`mt-2 text-2xl font-bold ${valueClass}`}
          >
            {value}
          </p>

        </div>

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconClass}`}
        >
          {icon}
        </div>

      </div>

    </div>
  );
};

export default AdminCategoryManagement;
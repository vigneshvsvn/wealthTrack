import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";

import {
  FiAlertTriangle,
  FiCheck,
  FiEdit2,
  FiShield,
  FiTrash2,
  FiUserCheck,
  FiUserX,
  FiUsers,
  FiX,
} from "react-icons/fi";

import {
  getUsers,
  updateUser,
  deleteUser,
} from "../../features/auth/authService";

/* ============================================================
   HELPERS
============================================================ */

const formatDate = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/* ============================================================
   COMPONENT
============================================================ */

const AdminUserManagement = () => {
  /* ============================================================
     AUTH
  ============================================================ */

  const currentUser = useSelector(
    (state) => state.auth?.user
  );

  /* ============================================================
     DATA
  ============================================================ */

  const [users, setUsers] = useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [operationLoading, setOperationLoading] =
    useState(false);

  /* ============================================================
     FILTERS
  ============================================================ */

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("ALL");

  const [roleFilter, setRoleFilter] =
    useState("ALL");

  /* ============================================================
     EDIT USER
  ============================================================ */

  const [editingUser, setEditingUser] =
    useState(null);

  const [editForm, setEditForm] =
    useState({
      firstName: "",
      lastName: "",
      email: "",
      role: "USER",
      status: "ACTIVE",
      currency: "INR",
    });

  /* ============================================================
     DELETE USER
  ============================================================ */

  const [deletingUser, setDeletingUser] =
    useState(null);

  /* ============================================================
     LOAD USERS
  ============================================================ */

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const data =
        await getUsers();

      setUsers(
        Array.isArray(data)
          ? data
          : []
      );
    } catch (err) {
      console.error(
        "Unable to load users:",
        err
      );

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load users."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  /* ============================================================
     FILTERED USERS
  ============================================================ */

  const filteredUsers =
    useMemo(() => {
      const searchTerm =
        search
          .trim()
          .toLowerCase();

      return users.filter(
        (item) => {
          const fullName =
            `${item.firstName || ""} ${
              item.lastName || ""
            }`
              .trim()
              .toLowerCase();

          const matchesSearch =
            !searchTerm ||
            fullName.includes(
              searchTerm
            ) ||
            String(
              item.email || ""
            )
              .toLowerCase()
              .includes(
                searchTerm
              ) ||
            String(
              item.id || ""
            )
              .toLowerCase()
              .includes(
                searchTerm
              );

          const matchesStatus =
            statusFilter === "ALL" ||
            item.status ===
              statusFilter;

          const matchesRole =
            roleFilter === "ALL" ||
            item.role ===
              roleFilter;

          return (
            matchesSearch &&
            matchesStatus &&
            matchesRole
          );
        }
      );
    }, [
      users,
      search,
      statusFilter,
      roleFilter,
    ]);

  /* ============================================================
     STATISTICS
  ============================================================ */

  const totalUsers =
    users.length;

  const activeUsers =
    users.filter(
      (item) =>
        item.status === "ACTIVE"
    ).length;

  const inactiveUsers =
    users.filter(
      (item) =>
        item.status !== "ACTIVE"
    ).length;

  const adminUsers =
    users.filter(
      (item) =>
        item.role === "ADMIN"
    ).length;

  /* ============================================================
     EDIT USER
  ============================================================ */

  const openEditModal = (
    user
  ) => {
    setEditingUser(user);

    setEditForm({
      firstName:
        user.firstName || "",
      lastName:
        user.lastName || "",
      email: user.email || "",
      role:
        user.role || "USER",
      status:
        user.status || "ACTIVE",
      currency:
        user.currency || "INR",
    });

    setError("");
  };

  const closeEditModal = () => {
    if (operationLoading) {
      return;
    }

    setEditingUser(null);

    setEditForm({
      firstName: "",
      lastName: "",
      email: "",
      role: "USER",
      status: "ACTIVE",
      currency: "INR",
    });
  };

  const handleEditChange = (
    event
  ) => {
    const {
      name,
      value,
    } = event.target;

    setEditForm(
      (current) => ({
        ...current,
        [name]: value,
      })
    );

    setError("");
  };

  /* ============================================================
     UPDATE USER
  ============================================================ */

  const handleUpdateUser =
    async (event) => {
      event.preventDefault();

      if (!editingUser) {
        return;
      }

      const firstName =
        editForm.firstName.trim();

      const lastName =
        editForm.lastName.trim();

      const email =
        editForm.email.trim();

      if (!firstName) {
        setError(
          "First name is required."
        );
        return;
      }

      if (!email) {
        setError(
          "Email is required."
        );
        return;
      }

      const isSelf =
        String(
          editingUser.id
        ) ===
        String(
          currentUser?.id
        );

      if (
        isSelf &&
        editForm.status !==
          "ACTIVE"
      ) {
        setError(
          "You cannot deactivate your own administrator account."
        );
        return;
      }

      if (
        isSelf &&
        editForm.role !==
          "ADMIN"
      ) {
        setError(
          "You cannot remove your own administrator role."
        );
        return;
      }

      try {
        setOperationLoading(
          true
        );
        setError("");

        const updatedUser =
          await updateUser(
            editingUser.id,
            {
              firstName,
              lastName,
              email,
              role:
                editForm.role,
              status:
                editForm.status,
              currency:
                editForm.currency,
            }
          );

        setUsers(
          (current) =>
            current.map(
              (user) =>
                user.id ===
                editingUser.id
                  ? updatedUser
                  : user
            )
        );

        closeEditModal();
      } catch (err) {
        console.error(
          "Update user failed:",
          err
        );

        setError(
          err?.response?.data
            ?.message ||
            err?.message ||
            "Unable to update user."
        );
      } finally {
        setOperationLoading(
          false
        );
      }
    };

  /* ============================================================
     STATUS
  ============================================================ */

  const handleStatusChange =
    async (
      user,
      newStatus
    ) => {
      const isSelf =
        String(user.id) ===
        String(currentUser?.id);

      if (
        isSelf &&
        newStatus !== "ACTIVE"
      ) {
        setError(
          "You cannot deactivate your own administrator account."
        );
        return;
      }

      const actionLabel =
        newStatus === "ACTIVE"
          ? "activate"
          : "deactivate";

      const fullName =
        `${user.firstName || ""} ${
          user.lastName || ""
        }`.trim() ||
        user.email ||
        user.id;

      const confirmed =
        window.confirm(
          `Are you sure you want to ${actionLabel} ${fullName}?`
        );

      if (!confirmed) {
        return;
      }

      try {
        setOperationLoading(
          true
        );
        setError("");

        const updatedUser =
          await updateUser(
            user.id,
            {
              status:
                newStatus,
            }
          );

        setUsers(
          (current) =>
            current.map(
              (item) =>
                item.id === user.id
                  ? updatedUser
                  : item
            )
        );
      } catch (err) {
        console.error(
          "Status update failed:",
          err
        );

        setError(
          err?.response?.data
            ?.message ||
            err?.message ||
            "Unable to update user status."
        );
      } finally {
        setOperationLoading(
          false
        );
      }
    };

  /* ============================================================
     ROLE
  ============================================================ */

  const handleRoleChange =
    async (
      user,
      newRole
    ) => {
      const isSelf =
        String(user.id) ===
        String(currentUser?.id);

      if (
        isSelf &&
        newRole !== "ADMIN"
      ) {
        setError(
          "You cannot remove your own administrator role."
        );
        return;
      }

      if (
        user.role === newRole
      ) {
        return;
      }

      const fullName =
        `${user.firstName || ""} ${
          user.lastName || ""
        }`.trim() ||
        user.email ||
        user.id;

      const confirmed =
        window.confirm(
          `Change ${fullName} from ${user.role} to ${newRole}?`
        );

      if (!confirmed) {
        return;
      }

      try {
        setOperationLoading(
          true
        );
        setError("");

        const updatedUser =
          await updateUser(
            user.id,
            {
              role: newRole,
            }
          );

        setUsers(
          (current) =>
            current.map(
              (item) =>
                item.id === user.id
                  ? updatedUser
                  : item
            )
        );
      } catch (err) {
        console.error(
          "Role update failed:",
          err
        );

        setError(
          err?.response?.data
            ?.message ||
            err?.message ||
            "Unable to update user role."
        );
      } finally {
        setOperationLoading(
          false
        );
      }
    };

  /* ============================================================
     DELETE
  ============================================================ */

  const openDeleteConfirmation =
    (user) => {
      const isSelf =
        String(user.id) ===
        String(currentUser?.id);

      if (isSelf) {
        setError(
          "You cannot delete your own administrator account."
        );
        return;
      }

      setDeletingUser(user);
      setError("");
    };

  const closeDeleteConfirmation =
    () => {
      if (operationLoading) {
        return;
      }

      setDeletingUser(null);
    };

  const handleDeleteUser =
    async () => {
      if (!deletingUser) {
        return;
      }

      const isSelf =
        String(
          deletingUser.id
        ) ===
        String(
          currentUser?.id
        );

      if (isSelf) {
        setError(
          "You cannot delete your own administrator account."
        );
        return;
      }

      try {
        setOperationLoading(
          true
        );
        setError("");

        await deleteUser(
          deletingUser.id
        );

        setUsers(
          (current) =>
            current.filter(
              (user) =>
                user.id !==
                deletingUser.id
            )
        );

        setDeletingUser(null);
      } catch (err) {
        console.error(
          "Delete user failed:",
          err
        );

        setError(
          err?.response?.data
            ?.message ||
            err?.message ||
            "Unable to delete user."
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
        Loading users...
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">

        {/* ======================================================
            SUMMARY
        ====================================================== */}

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <UserStatCard
            title="Total Users"
            value={totalUsers}
            icon={<FiUsers />}
            iconClass="bg-slate-800 text-slate-300"
          />

          <UserStatCard
            title="Active Users"
            value={activeUsers}
            icon={<FiUserCheck />}
            iconClass="bg-emerald-950/60 text-emerald-400"
            valueClass="text-emerald-400"
          />

          <UserStatCard
            title="Inactive Users"
            value={inactiveUsers}
            icon={<FiUserX />}
            iconClass="bg-red-950/50 text-red-400"
            valueClass={
              inactiveUsers > 0
                ? "text-red-400"
                : "text-white"
            }
          />

          <UserStatCard
            title="Administrators"
            value={adminUsers}
            icon={<FiShield />}
            iconClass="bg-violet-950/60 text-violet-400"
            valueClass="text-violet-400"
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
            USER MANAGEMENT
        ====================================================== */}

        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">

          <div className="border-b border-slate-800 px-5 py-4">

            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

              <div>

                <h2 className="font-semibold text-white">
                  User Management
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Search, edit and manage registered WealthTrack users.
                </p>

              </div>

              <div className="flex flex-col gap-2 sm:flex-row">

                <input
                  type="text"
                  value={search}
                  onChange={(event) =>
                    setSearch(
                      event.target.value
                    )
                  }
                  placeholder="Search users..."
                  className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-emerald-500"
                />

                <select
                  value={
                    statusFilter
                  }
                  onChange={(event) =>
                    setStatusFilter(
                      event.target.value
                    )
                  }
                  className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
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

                <select
                  value={
                    roleFilter
                  }
                  onChange={(event) =>
                    setRoleFilter(
                      event.target.value
                    )
                  }
                  className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
                >
                  <option value="ALL">
                    All Roles
                  </option>

                  <option value="USER">
                    User
                  </option>

                  <option value="ADMIN">
                    Admin
                  </option>
                </select>

              </div>

            </div>

          </div>

          {filteredUsers.length ===
          0 ? (

            <div className="px-6 py-12 text-center">

              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-800 text-slate-500">
                <FiUsers />
              </div>

              <h3 className="mt-4 text-sm font-semibold text-white">
                No users found
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Try changing your search or filters.
              </p>

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full min-w-[1000px]">

                <thead>

                  <tr className="border-b border-slate-800 text-left">

                    <th className="px-5 py-3 text-xs font-medium uppercase tracking-wide text-slate-600">
                      User
                    </th>

                    <th className="px-5 py-3 text-xs font-medium uppercase tracking-wide text-slate-600">
                      User ID
                    </th>

                    <th className="px-5 py-3 text-xs font-medium uppercase tracking-wide text-slate-600">
                      Role
                    </th>

                    <th className="px-5 py-3 text-xs font-medium uppercase tracking-wide text-slate-600">
                      Status
                    </th>

                    <th className="px-5 py-3 text-xs font-medium uppercase tracking-wide text-slate-600">
                      Currency
                    </th>

                    <th className="px-5 py-3 text-xs font-medium uppercase tracking-wide text-slate-600">
                      Created
                    </th>

                    <th className="px-5 py-3 text-right text-xs font-medium uppercase tracking-wide text-slate-600">
                      Actions
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {filteredUsers.map(
                    (item) => {

                      const fullName =
                        `${item.firstName || ""} ${
                          item.lastName || ""
                        }`
                          .trim() ||
                        "Unnamed User";

                      const isSelf =
                        String(
                          item.id
                        ) ===
                        String(
                          currentUser?.id
                        );

                      return (
                        <tr
                          key={item.id}
                          className="border-b border-slate-800/70 hover:bg-slate-800/30"
                        >

                          {/* USER */}

                          <td className="px-5 py-4">

                            <div className="flex items-center gap-3">

                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-800 font-semibold text-emerald-400">
                                {(
                                  item.firstName ||
                                  fullName
                                )
                                  .charAt(
                                    0
                                  )
                                  .toUpperCase()}
                              </div>

                              <div className="min-w-0">

                                <div className="flex items-center gap-2">

                                  <p className="truncate text-sm font-medium text-white">
                                    {fullName}
                                  </p>

                                  {isSelf && (
                                    <span className="rounded-full bg-emerald-950/50 px-2 py-0.5 text-[9px] font-semibold text-emerald-400">
                                      YOU
                                    </span>
                                  )}

                                </div>

                                <p className="truncate text-xs text-slate-600">
                                  {item.email}
                                </p>

                              </div>

                            </div>

                          </td>

                          {/* ID */}

                          <td className="px-5 py-4">

                            <span className="font-mono text-xs text-slate-500">
                              {item.id}
                            </span>

                          </td>

                          {/* ROLE */}

                          <td className="px-5 py-4">

                            <select
                              value={
                                item.role ||
                                "USER"
                              }
                              disabled={
                                operationLoading ||
                                isSelf
                              }
                              onChange={(
                                event
                              ) =>
                                handleRoleChange(
                                  item,
                                  event
                                    .target
                                    .value
                                )
                              }
                              className={`rounded-lg border border-slate-700 bg-slate-800 px-2 py-1.5 text-xs outline-none focus:border-emerald-500 ${
                                item.role ===
                                "ADMIN"
                                  ? "text-violet-400"
                                  : "text-slate-300"
                              } disabled:opacity-50`}
                            >
                              <option value="USER">
                                USER
                              </option>

                              <option value="ADMIN">
                                ADMIN
                              </option>
                            </select>

                          </td>

                          {/* STATUS */}

                          <td className="px-5 py-4">

                            <button
                              type="button"
                              disabled={
                                operationLoading ||
                                isSelf
                              }
                              onClick={() =>
                                handleStatusChange(
                                  item,
                                  item.status ===
                                    "ACTIVE"
                                    ? "INACTIVE"
                                    : "ACTIVE"
                                )
                              }
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                                item.status ===
                                "ACTIVE"
                                  ? "bg-emerald-950/60 text-emerald-400 hover:bg-emerald-950"
                                  : "bg-red-950/50 text-red-400 hover:bg-red-950"
                              } disabled:opacity-50`}
                              title={
                                isSelf
                                  ? "You cannot deactivate yourself"
                                  : item.status ===
                                    "ACTIVE"
                                  ? "Deactivate user"
                                  : "Activate user"
                              }
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  item.status ===
                                  "ACTIVE"
                                    ? "bg-emerald-400"
                                    : "bg-red-400"
                                }`}
                              />

                              {item.status}
                            </button>

                          </td>

                          {/* CURRENCY */}

                          <td className="px-5 py-4">
                            <span className="text-xs text-slate-400">
                              {item.currency ||
                                "INR"}
                            </span>
                          </td>

                          {/* CREATED */}

                          <td className="px-5 py-4">
                            <span className="text-xs text-slate-500">
                              {formatDate(
                                item.createdAt
                              )}
                            </span>
                          </td>

                          {/* ACTIONS */}

                          <td className="px-5 py-4">

                            <div className="flex justify-end gap-1">

                              <button
                                type="button"
                                onClick={() =>
                                  openEditModal(
                                    item
                                  )
                                }
                                disabled={
                                  operationLoading
                                }
                                title="Edit user"
                                className="rounded-lg p-2 text-slate-500 hover:bg-slate-800 hover:text-white disabled:opacity-40"
                              >
                                <FiEdit2 />
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  openDeleteConfirmation(
                                    item
                                  )
                                }
                                disabled={
                                  operationLoading ||
                                  isSelf
                                }
                                title={
                                  isSelf
                                    ? "You cannot delete yourself"
                                    : "Delete user"
                                }
                                className="rounded-lg p-2 text-slate-500 hover:bg-red-950/40 hover:text-red-400 disabled:opacity-30"
                              >
                                <FiTrash2 />
                              </button>

                            </div>

                          </td>

                        </tr>
                      );
                    }
                  )}

                </tbody>

              </table>

            </div>
          )}

        </section>

      </div>

      {/* ======================================================
          EDIT USER MODAL
      ====================================================== */}

      {editingUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              closeEditModal();
            }
          }}
        >

          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">

            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">

              <div>

                <h2 className="text-lg font-semibold text-white">
                  Edit User
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Update account information.
                </p>

              </div>

              <button
                type="button"
                onClick={
                  closeEditModal
                }
                disabled={
                  operationLoading
                }
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-800 hover:text-white disabled:opacity-40"
              >
                <FiX />
              </button>

            </div>

            <form
              onSubmit={
                handleUpdateUser
              }
              className="space-y-4 p-5"
            >

              {/* FIRST NAME */}

              <div>

                <label className="mb-2 block text-sm font-medium text-slate-300">
                  First Name
                </label>

                <input
                  type="text"
                  name="firstName"
                  value={
                    editForm.firstName
                  }
                  onChange={
                    handleEditChange
                  }
                  required
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
                />

              </div>

              {/* LAST NAME */}

              <div>

                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Last Name
                </label>

                <input
                  type="text"
                  name="lastName"
                  value={
                    editForm.lastName
                  }
                  onChange={
                    handleEditChange
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
                />

              </div>

              {/* EMAIL */}

              <div>

                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Email
                </label>

                <input
                  type="email"
                  name="email"
                  value={
                    editForm.email
                  }
                  onChange={
                    handleEditChange
                  }
                  required
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
                />

              </div>

              {/* ROLE / STATUS / CURRENCY */}

              <div className="grid gap-4 sm:grid-cols-3">

                <div>

                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Role
                  </label>

                  <select
                    name="role"
                    value={
                      editForm.role
                    }
                    onChange={
                      handleEditChange
                    }
                    disabled={
                      String(
                        editingUser.id
                      ) ===
                      String(
                        currentUser?.id
                      )
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-3 text-sm text-white outline-none focus:border-emerald-500 disabled:opacity-50"
                  >
                    <option value="USER">
                      USER
                    </option>

                    <option value="ADMIN">
                      ADMIN
                    </option>
                  </select>

                </div>

                <div>

                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Status
                  </label>

                  <select
                    name="status"
                    value={
                      editForm.status
                    }
                    onChange={
                      handleEditChange
                    }
                    disabled={
                      String(
                        editingUser.id
                      ) ===
                      String(
                        currentUser?.id
                      )
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-3 text-sm text-white outline-none focus:border-emerald-500 disabled:opacity-50"
                  >
                    <option value="ACTIVE">
                      ACTIVE
                    </option>

                    <option value="INACTIVE">
                      INACTIVE
                    </option>
                  </select>

                </div>

                <div>

                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Currency
                  </label>

                  <select
                    name="currency"
                    value={
                      editForm.currency
                    }
                    onChange={
                      handleEditChange
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-3 text-sm text-white outline-none focus:border-emerald-500"
                  >
                    <option value="INR">
                      INR
                    </option>

                    <option value="USD">
                      USD
                    </option>

                    <option value="EUR">
                      EUR
                    </option>

                    <option value="GBP">
                      GBP
                    </option>
                  </select>

                </div>

              </div>

              {/* SELF WARNING */}

              {String(
                editingUser.id
              ) ===
                String(
                  currentUser?.id
                ) && (
                <div className="rounded-xl border border-amber-900/50 bg-amber-950/20 px-4 py-3 text-xs leading-5 text-amber-300">
                  Your own administrator role and active status are protected from changes here.
                </div>
              )}

              {/* ACTIONS */}

              <div className="flex justify-end gap-3 border-t border-slate-800 pt-4">

                <button
                  type="button"
                  onClick={
                    closeEditModal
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
                    : "Save Changes"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

      {/* ======================================================
          DELETE MODAL
      ====================================================== */}

      {deletingUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              closeDeleteConfirmation();
            }
          }}
        >

          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">

            <div className="p-5">

              <div className="flex items-start gap-4">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-950/50 text-red-400">
                  <FiTrash2 />
                </div>

                <div>

                  <h2 className="text-lg font-semibold text-white">
                    Delete User?
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    You are about to permanently delete{" "}
                    <span className="font-semibold text-white">
                      {deletingUser.firstName}{" "}
                      {deletingUser.lastName}
                    </span>
                    .
                  </p>

                  <p className="mt-2 text-xs text-red-400">
                    This action cannot be undone.
                  </p>

                </div>

              </div>

            </div>

            <div className="flex justify-end gap-3 border-t border-slate-800 px-5 py-4">

              <button
                type="button"
                onClick={
                  closeDeleteConfirmation
                }
                disabled={
                  operationLoading
                }
                className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={
                  handleDeleteUser
                }
                disabled={
                  operationLoading
                }
                className="inline-flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-400 disabled:opacity-50"
              >
                <FiTrash2 />

                {operationLoading
                  ? "Deleting..."
                  : "Delete User"}
              </button>

            </div>

          </div>

        </div>
      )}

    </>
  );
};

/* ============================================================
   USER STAT CARD
============================================================ */

const UserStatCard = ({
  title,
  value,
  icon,
  iconClass,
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
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
        >
          {icon}
        </div>

      </div>

    </div>
  );
};

export default AdminUserManagement;
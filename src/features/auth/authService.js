import axiosClient from "../../api/axiosClient";

/* ============================================================
   GET ALL USERS
============================================================ */

export const getUsers = async () => {
  const response = await axiosClient.get(
    "/users"
  );

  return response.data;
};

/* ============================================================
   LOGIN
============================================================ */

export const loginUser = async (
  email,
  password
) => {
  const response = await axiosClient.get(
    `/users?email=${encodeURIComponent(
      email
    )}&password=${encodeURIComponent(
      password
    )}`
  );

  /* ----------------------------------------------------------
     INVALID CREDENTIALS
  ---------------------------------------------------------- */

  if (response.data.length === 0) {
    throw new Error(
      "Invalid email or password"
    );
  }

  const user = response.data[0];

  /* ----------------------------------------------------------
     ACCOUNT STATUS CHECK
  ---------------------------------------------------------- */

  if (user.status !== "ACTIVE") {
    throw new Error(
      "Your account is inactive. Please contact the administrator."
    );
  }

  /* ----------------------------------------------------------
     LOGIN SUCCESS
  ---------------------------------------------------------- */

  return user;
};

/* ============================================================
   SIGNUP
============================================================ */

export const signupUser = async (
  userData
) => {
  const existingUsers =
    await axiosClient.get(
      `/users?email=${encodeURIComponent(
        userData.email
      )}`
    );

  if (existingUsers.data.length > 0) {
    throw new Error(
      "Email already registered"
    );
  }

  const response =
    await axiosClient.post(
      "/users",
      userData
    );

  return response.data;
};

/* ============================================================
   UPDATE USER
============================================================ */

export const updateUser = async (
  userId,
  userData
) => {
  const response =
    await axiosClient.patch(
      `/users/${userId}`,
      userData
    );

  return response.data;
};

/* ============================================================
   DELETE USER
============================================================ */

export const deleteUser = async (
  userId
) => {
  await axiosClient.delete(
    `/users/${userId}`
  );

  return userId;
};
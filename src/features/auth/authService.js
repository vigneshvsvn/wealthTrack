import axiosClient, {
  getResponseData,
  normalizeResource,
} from "../../api/axiosClient";

export const getUsers = async () => {
  const response = await axiosClient.get("/users");
  return getResponseData(response).map(normalizeResource);
};

export const loginUser = async (email, password) => {
  const response = await axiosClient.post("/auth/login", { email, password });
  const { token, user } = getResponseData(response);
  const normalizedUser = normalizeResource(user);

  localStorage.setItem("wealthtrack_token", token);
  localStorage.setItem("wealthtrack_user", JSON.stringify(normalizedUser));
  return normalizedUser;
};

export const logoutUser = () => {
  localStorage.removeItem("wealthtrack_token");
  localStorage.removeItem("wealthtrack_user");
};

export const signupUser = async (userData) => {
  const response = await axiosClient.post("/auth/register", userData);
  return normalizeResource(getResponseData(response));
};

export const updateUser = async (userId, userData) => {
  const response = await axiosClient.put(`/users/${userId}`, userData);
  return normalizeResource(getResponseData(response));
};

export const deleteUser = async (userId) => {
  await axiosClient.delete(`/users/${userId}`);
  return userId;
};
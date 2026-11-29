import axios from "axios";

const axiosClient = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:5000/api/v1",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("wealthtrack_token");
  const isAiFunction = String(config.url || "").includes(
    "/.netlify/functions/",
  );

  if (token && !isAiFunction) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const getResponseData = (response) =>
  response.data?.data ?? response.data;

export const normalizeResource = (resource) => {
  if (!resource || typeof resource !== "object") {
    return resource;
  }

  const normalized = {
    ...resource,
    id: resource.id ?? resource._id,
  };

  if (normalized.userId && typeof normalized.userId === "object") {
    normalized.userId =
      normalized.userId.id ?? normalized.userId._id;
  }

  return normalized;
};

export default axiosClient;
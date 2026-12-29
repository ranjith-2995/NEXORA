
import API_BASE_URL from "../config/api";

export const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem("nexoraToken");

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.status === 401) {
    localStorage.removeItem("nexoraToken");
    localStorage.removeItem("nexoraUser");

    window.location.href = "/login";

    throw new Error("Session expired. Please login again.");
  }

  return response;
};

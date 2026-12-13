import axios from "axios";

export const apiClient = axios.create({
  baseURL: "https://dummyjson.com",
  headers: {
    Accept: "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  config.headers.set("Accept", "application/json");
  return config;
});

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (!axios.isAxiosError(error) || axios.isCancel(error)) {
      return Promise.reject(error);
    }

    const responseMessage = error.response?.data?.message;
    const message =
      typeof responseMessage === "string"
        ? responseMessage
        : error.response
          ? `Request failed (${error.response.status})`
          : "Unable to reach the server. Please check your connection and try again.";

    return Promise.reject(new Error(message, { cause: error }));
  },
);

import axios from "axios";
import Cookies from "js-cookie";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api",
  withCredentials: true,
  validateStatus: (status) => {
    return status === 400 || status === 403 || (status >= 200 && status < 300);
  },
});

// Request Interceptor to add the Authorization header
api.interceptors.request.use(
  async (config) => {
    const token = Cookies.get("accessToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Variables to handle concurrent refreshes
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

// Response Interceptor to handle 401 error
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Call the refresh endpoint
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
          {
            withCredentials: true,
          }
        );

        const newAccessToken = response.data.accessToken;

        if (!newAccessToken) {
          Cookies.remove("accessToken");
          Cookies.remove("refreshToken");

          return Promise.reject(error);
        }

        // Update the access token cookie
        Cookies.set("accessToken", newAccessToken);

        // Update the Authorization header
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        // Process the queue
        processQueue(null, newAccessToken);

        // Retry the original request
        return axios.request({
          ...originalRequest,
          baseURL:
            process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api",
          withCredentials: true,
          validateStatus: (status) => {
            return (
              status === 400 ||
              status === 403 ||
              (status >= 200 && status < 300)
            );
          },
        });
      } catch (refreshError) {
        // If refresh fails, process queue with error
        processQueue(refreshError, null);

        // Remove the access token and reject
        Cookies.remove("accessToken");
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;

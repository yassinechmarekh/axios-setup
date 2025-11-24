import axios, { HttpStatusCode } from "axios";
import { cookies } from "next/headers";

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
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor to handle 401 error
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    // We recover the original request that failed
    const originalRequest = error.config;

    if (
      error.response.status === HttpStatusCode.Unauthorized &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      try {
        const cookieStore = await cookies();
        const refreshToken = cookieStore.get("refreshToken")?.value;

        if (!refreshToken) {
          return Promise.reject(error);
        }

        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
          {
            headers: {
              Cookie: `refreshToken=${refreshToken}`,
            },
          }
        );

        if (response.status !== HttpStatusCode.Ok) {
          cookieStore.delete("accessToken");
          cookieStore.delete("refreshToken");
          return Promise.reject(error);
        }

        const newAccessToken = response.data.accessToken;

        if (!newAccessToken) {
          cookieStore.delete("accessToken");
          cookieStore.delete("refreshToken");
          return Promise.reject(error);
        }

        // set new access token
        await axios.post(
          `${process.env.NEXT_PUBLIC_CLIENT_URL}/api/auth/set-access-token`,
          {
            accessToken: newAccessToken,
          }
        );

        // replace authorization header with new access token
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        // retry the original request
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
      } catch (error) {
        console.log("Error in refresh token");
        return Promise.reject(error);
      }
    }
    return Promise.reject(error);
  }
);

export default api;

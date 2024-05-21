// apiClient.js
import { BASE_URL } from "@/utils/baseUrl";
import axios from "axios";
import Cookies from "js-cookie";

axios.defaults.baseURL = `${BASE_URL}`;

axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (!originalRequest._retry && error.response?.status === 401) {
      originalRequest._retry = true;

      // Handle 401 status code
      Cookies.remove("token");
      window.location.replace("/login");

      // Prevent further execution of the request
      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);

export default axios;

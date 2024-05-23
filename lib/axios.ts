// utils/axiosInstance.ts
import axios from 'axios';
import { toast } from 'react-toastify';
import Cookies from 'js-cookie';
import { BASE_URL } from '@/utils/baseUrl';

const axiosInstance = axios.create({
  baseURL: `${BASE_URL}`,
});

let isRedirecting = false;

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401 && !isRedirecting) {
      isRedirecting = true;
      toast.error("Session expired, kindly login");
      Cookies.remove("token");
      setTimeout(() => {
        window.location.href = "/login";
        isRedirecting = false;
      }, 100); 
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;

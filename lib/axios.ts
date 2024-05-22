import axios from 'axios';
import { toast } from 'react-toastify';
import Cookies from 'js-cookie';
import { BASE_URL } from '@/utils/baseUrl';

export const axiosInstance = axios.create({
  baseURL: `${BASE_URL}`,
});

axiosInstance.interceptors.response.use(
  response => response,
  error => {
    if (error.response && error.response.status === 401) {
      toast.error('Session expired. Redirecting to login...');
      Cookies.remove('token');
      setTimeout(() => {
        window.location.href = '/login'; 
      }, 3000); 
    }
    return Promise.reject(error);
  }
);

import { useToken } from "@/hooks/auth/useToken";
import axiosInstance from "@/lib/axios";
import { BASE_URL } from "@/utils/baseUrl";
import  axios  from "axios";
import  { AxiosError } from "axios";

export const getUser = async () => {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { token } = useToken();
  try {
    const response = await axiosInstance.get(`${BASE_URL}/dashboard`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    console.log(response);

    if (response?.data?.success === 1) {
      return response?.data?.data;
    } else {
      throw new Error(response.data.message);
    }
  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      throw new Error(error?.response?.data?.error?.message);
    } else if (error instanceof Error) {
      throw error;
    } else throw new Error("Error occurred while logging in");
  }
};

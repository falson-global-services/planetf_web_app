import axiosInstance from "@/lib/axios";
import { SigninFormValues } from "@/models/auth";
import axios, { AxiosError, AxiosResponse } from "axios";
import Cookies from "js-cookie";

const BASE_URL = process.env.NEXT_PUBLIC_PLANETF_API_V3;

interface ApiResponseType {
  token: string;
  message: string | undefined;
  success: number | undefined;
  data: any;
}

export const signinWithEmail = async ({
  user_name,
  password,
}: SigninFormValues) => {
  try {
    const response: AxiosResponse<ApiResponseType> = await axios.post(
      `${BASE_URL}/login`,
      {
        user_name,
        password,
      }
    );

    console.log(response, "loginshus");

    if (response?.data?.success === 1 ) {
      Cookies.set("token", response?.data?.token);
      return { success: true, data: response?.data };
    } else if (response?.data?.success === 3) {
      return response?.data
    } else {
      throw new Error(response?.data?.message);
    }
  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      throw new Error(error?.response?.data?.error?.message);
    } else if (error instanceof Error) {
      throw error;
    } else throw new Error("Error occurred while logging in");
  }
};

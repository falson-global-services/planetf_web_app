import { SigninFormValues } from "@/models/auth";
import { BASE_URL_V3 } from "@/utils/baseUrl";
import axios, { AxiosError, AxiosResponse } from "axios";
import Cookies from "js-cookie";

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
      `${BASE_URL_V3}/login`,
      {
        user_name,
        password,
      },
    );

    console.log(response, "loginshus");

    if (response?.data?.success === 1) {
      Cookies.set("token", response?.data?.token);
      return { success: true, data: response?.data };
    } else if (response?.data?.success === 3) {
      return response?.data;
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

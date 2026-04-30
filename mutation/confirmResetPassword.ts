import { BASE_URL_V3 } from "@/utils/baseUrl";
import axios, { AxiosError } from "axios";

export interface ConfirmResetPasswordValues {
  email: string;
  code: string;
}

export const confirmResetPassword = async ({ email, code }: ConfirmResetPasswordValues) => {
  try {
    const response = await axios.post(`${BASE_URL_V3}/confirm-resetpassword`, { email, code });

    if (response?.data?.success === 1) {
      return {
        success: true,
        data: response.data?.data,
        message: response.data?.message,
      };
    } else {
      throw new Error(response.data.message);
    }
  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      throw new Error(error?.response?.data?.error?.message || error?.response?.data?.message);
    } else if (error instanceof Error) {
      throw error;
    } else throw new Error("Error occurred while verifying reset code");
  }
};

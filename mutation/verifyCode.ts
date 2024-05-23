/* eslint-disable react-hooks/rules-of-hooks */
import { useToken } from "@/hooks/auth/useToken";
import { axiosInstance } from "@/lib/axios";
import {
  ForgotPasswordFormOneValues,
  VerifyEmailFormValues,
  VerifyOtpFormValues,
} from "@/models/auth";
import { BASE_URL } from "@/utils/baseUrl";
import axios, { AxiosError } from "axios";

export const verifyCode = async ({ email, code }: VerifyOtpFormValues) => {
  const { token } = useToken();
  try {
    const response = await axiosInstance.post(
      `/email-verification-continue`,
      {
        email,
        code
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    console.log(response, "verufu");

    if (response?.data?.success === 1) {
      return {
        success: true,
        data: response.data?.data,
        message: response.data?.message,
      };
    } else {
      throw new Error(response?.data?.message);
    }
  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      console.log(error, "err");
      
      throw new Error(error?.response?.data?.message);
    } else if (error instanceof Error) {
      throw error;
    } else throw new Error("Error occurred while logging in");
  }
};

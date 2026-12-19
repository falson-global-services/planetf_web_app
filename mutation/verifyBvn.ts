import { BvnFormValues, NinFormValues } from "@/models/auth";
import Cookies from "js-cookie";
import axios, { AxiosError, AxiosResponse } from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_PLANETF_API;

interface ApiResponseType {
  token: string;
  message: string | undefined;
  success: number | undefined;
  data: any;
}

export const verifyBvn = async ({ email, bvn }: BvnFormValues) => {
  try {
    const response: AxiosResponse<ApiResponseType> = await axios.post(
      `https://softconnet.com.ng/api/kycUpdate`,

      {
        email,
        bvn,
      },
      { headers: { Authorization: `Bearer ${Cookies.get("token")}` } }
    );

    if (response?.data?.success === 1) {
      return { success: true, data: response?.data };
    } else {
      throw new Error(response?.data?.message);
    }
  } catch (error: unknown) {
    if (error instanceof AxiosError) {

      throw new Error(error.response?.data?.message);
    } else if (error instanceof Error) {
      throw new Error(error?.message);
    } else throw new Error("Error occurred while logging in");
  }
};

export const verifyNin = async ({ email, nin }: NinFormValues) => {
  try {
    const response: AxiosResponse<ApiResponseType> = await axios.post(
      `https://softconnet.com.ng/api/kycUpdate`,

      {
        email,
        nin,
      },
      { headers: { Authorization: `Bearer ${Cookies.get("token")}` } }
    );

    if (response?.data?.success === 1) {
      return { success: true, data: response?.data };
    } else {
      throw new Error(response?.data?.message);
    }
  } catch (error: unknown) {
    if (error instanceof AxiosError) {

      throw new Error(error.response?.data?.message);
    } else if (error instanceof Error) {
      throw new Error(error?.message);
    } else throw new Error("Error occurred while logging in");
  }
};

/* eslint-disable react-hooks/rules-of-hooks */
import { useToken } from "@/hooks/auth/useToken";
import { axiosInstance } from "@/lib/axios";
import { BASE_URL } from "@/utils/baseUrl";
import axios, { AxiosError } from "axios";

interface GetCGBundlesOptions {
  network?: string;
  type?: string;
}

export const getCGBundles = async (options?: GetCGBundlesOptions) => {
  const { token } = useToken();

  try {
    const response = await axiosInstance.get(`${BASE_URL}/cg-bundles`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: options
    });

    console.log(response?.data,"sfdtf");
    

    if (response?.data?.success === 1) {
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

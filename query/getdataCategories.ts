/* eslint-disable react-hooks/rules-of-hooks */
import { useToken } from "@/hooks/auth/useToken";
import axios, { AxiosError } from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_PLANETF_API_V3;

export const getDataCategories = async (network: string, cat:string) => {
  const { token } = useToken();

  try {
    const response = await axios.get(`${BASE_URL}/data/${network}/${cat}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    console.log(response, "ress");
    

    if (response?.data?.success === 1) {
      return response?.data?.data;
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

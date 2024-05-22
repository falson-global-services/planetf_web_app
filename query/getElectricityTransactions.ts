/* eslint-disable react-hooks/rules-of-hooks */
import { useToken } from "@/hooks/auth/useToken";
import { axiosInstance } from "@/lib/axios";
import { BASE_URL } from "@/utils/baseUrl";
import axios, { AxiosError } from "axios";

export const getElectricityTransaction = async (
  dateFrom: string,
  dateTo: string
) => {
  const { token } = useToken();

  try {
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: {} as { date_from?: string; date_to?: string },
    };

    if (dateFrom && dateTo) {
      config.params.date_from = dateFrom;
      config.params.date_to = dateTo;
    }

    const response = await axiosInstance.get(
      `${BASE_URL}/transactions-electricity`,
      config
    );

    if (response?.data?.success === 1) {
      return response?.data;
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

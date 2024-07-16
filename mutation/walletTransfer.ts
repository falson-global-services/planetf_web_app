/* eslint-disable react-hooks/rules-of-hooks */
import { useToken } from "@/hooks/auth/useToken";
import axiosInstance from "@/lib/axios";
import {
  BonusTransferFormValues,
  UsernameVaidationFormValues,
  WalletTransferFormValues,
} from "@/models/auth";
import { BASE_URL } from "@/utils/baseUrl";
import axios, { AxiosError, AxiosResponse } from "axios";

interface ApiResponseType {
  token: string;
  message: string | undefined;
  success: number | undefined;
  data: any;
}

export const walletTransfer = async ({
  user_name,
  amount,
  reference,
  narration,
}: WalletTransferFormValues) => {
  const { token } = useToken();
  try {
    const response: AxiosResponse<ApiResponseType> = await axios.post(
      `${BASE_URL}/w2w/transfer`,
      {
        user_name,
        amount,
        reference,
        narration,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    console.log(response, "verifyyyyy");

    if (response?.data?.success === 1) {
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

export const bonusTransfer = async ({
  wallet,
  amount,
}: BonusTransferFormValues) => {
  const { token } = useToken();
  try {
    const response: AxiosResponse<ApiResponseType> = await axios.post(
      `${BASE_URL}/moveFunds`,
      {
        wallet,
        amount,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    console.log(response, "verifyyyyy");

    if (response?.data?.success === 1) {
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

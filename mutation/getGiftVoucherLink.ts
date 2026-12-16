import axiosInstance from "@/lib/axios";
import { BASE_URL } from "@/utils/baseUrl";
import { AxiosError } from "axios";
import Cookies from "js-cookie";

interface ApiResponseType {
  success: number;
  message?: string;
  data?: { url: string; expires_in: number };
}

/**
 * Link to the customer's own "Send a gift" page on the backend.
 * It works once and expires in 10 minutes, so ask for a new one each time and never store or log it.
 */
export const getGiftVoucherLink = async (personId?: number): Promise<string> => {
  try {
    const { data } = await axiosInstance.post<ApiResponseType>(
      `${BASE_URL}/vouchers/web-link`,
      personId ? { person_id: personId } : {}, // fills in the name and number of someone in My People
      { headers: { Accept: "application/json", Authorization: `Bearer ${Cookies.get("token")}` } }
    );
    if (data?.success === 1 && data.data?.url) {
      return data.data.url;
    }
    throw new Error(data?.message || "Gift vouchers could not be opened. Please try again.");
  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      if (error.response?.status === 429) {
        throw new Error("Too many tries. Please wait a minute and try again.");
      }
      // 4xx messages are written for customers; 5xx and network errors are not.
      const status = error.response?.status ?? 0;
      const message = status >= 400 && status < 500 ? error.response?.data?.message : "";
      throw new Error(message || "Gift vouchers could not be opened. Check your connection and try again.");
    }
    throw error;
  }
};

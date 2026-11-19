import { useMutation } from "@tanstack/react-query";
import axios, { AxiosError } from "axios";
import { useToken } from "@/hooks/auth/useToken";
import { BASE_URL } from "@/utils/baseUrl";

export type CustomerDetails = { customerName: string; customerAddress?: string };

type Params = {
  provider: string;
  number: string;
  service: "tv" | "electricity";
  /** e.g. PREPAID / POSTPAID for electricity */
  type?: string;
};

/**
 * Looks up the customer behind a smart card or meter number via `POST /validate`.
 * The API returns the customer under `details` (tv) or `others` (electricity).
 */
export const useValidateCustomer = () => {
  const { token } = useToken();

  return useMutation<CustomerDetails, Error, Params>({
    mutationFn: async (params) => {
      try {
        const res = await axios.post(`${BASE_URL}/validate`, params, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res?.data?.success === 1) return { ...res.data.others, ...res.data.details };
        throw new Error(res?.data?.message || "Could not verify this number");
      } catch (error) {
        if (error instanceof AxiosError) {
          throw new Error(error.response?.data?.error?.message || error.message);
        }
        throw error;
      }
    },
  });
};

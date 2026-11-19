import { useQuery } from "@tanstack/react-query";
import axios, { AxiosError } from "axios";
import { useToken } from "@/hooks/auth/useToken";
import { BASE_URL } from "@/utils/baseUrl";

export const ACCOUNT_NUMBER_LENGTH = 10;

/** Resolves the account name for a bank code + 10-digit account number. */
export const useVerifyBankAccount = (bankCode: string, accountNumber: string) => {
  const { token } = useToken();

  return useQuery<string, Error>({
    queryKey: ["verify-bank", bankCode, accountNumber],
    enabled: !!token && !!bankCode && accountNumber.length === ACCOUNT_NUMBER_LENGTH,
    retry: false,
    staleTime: 1000 * 60 * 10,
    queryFn: async () => {
      try {
        const res = await axios.post(
          `${BASE_URL}/verifyBank`,
          { accountnumber: accountNumber, code: bankCode },
          { headers: { Authorization: `Bearer ${token}`, version: "1.0" } },
        );
        if (res?.data?.success === 1) return res.data.data;
        throw new Error(res?.data?.message || "Could not verify this account");
      } catch (error) {
        if (error instanceof AxiosError) {
          throw new Error(error.response?.data?.error?.message || error.message);
        }
        throw error;
      }
    },
  });
};

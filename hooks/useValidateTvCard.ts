import { useMutation } from "@tanstack/react-query";
import axios, { AxiosError } from "axios";
import { useToken } from "@/hooks/auth/useToken";
import { BASE_URL } from "@/utils/baseUrl";

/** Looks up the customer behind a smart card / IUC number. */
export const useValidateTvCard = () => {
  const { token } = useToken();

  return useMutation<{ customerName: string }, Error, { provider: string; number: string }>({
    mutationFn: async ({ provider, number }) => {
      try {
        const res = await axios.post(
          `${BASE_URL}/validate`,
          { provider, number, service: "tv" },
          { headers: { Authorization: `Bearer ${token}` } },
        );
        if (res?.data?.success === 1) return res.data.details;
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

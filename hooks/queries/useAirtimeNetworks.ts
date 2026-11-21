import { useQuery } from "@tanstack/react-query";
import { getAirtime } from "@/query/getAirtime";
import { useToken } from "@/hooks/auth/useToken";

export interface AirtimeNetwork {
  id: string | number;
  network: string;
  /** cashback rate, e.g. "3%" or 3 */
  discount: string | number;
}

/** Networks (and their cashback rates) available for airtime (`GET /airtime`). */
export const useAirtimeNetworks = () => {
  const { token } = useToken();

  return useQuery<AirtimeNetwork[], Error>({
    queryKey: ["airtime-networks"],
    queryFn: () => getAirtime(),
    enabled: !!token,
    staleTime: 1000 * 60 * 5,
  });
};

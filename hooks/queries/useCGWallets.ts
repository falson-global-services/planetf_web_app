import { useQuery } from "@tanstack/react-query";
import { getCGs } from "@/query/getCGs";
import { useToken } from "@/hooks/auth/useToken";
import { CGwallets } from "@/types/cg";

/** The user's CG wallets (`GET /cg-wallets`). */
export const useCGWallets = () => {
  const { token } = useToken();

  return useQuery<CGwallets[], Error>({
    queryKey: ["cg-wallets"],
    queryFn: async () => (await getCGs())?.data ?? [],
    enabled: !!token,
  });
};

import { useQuery } from "@tanstack/react-query";
import { getTv } from "@/query/getTv";
import { useToken } from "@/hooks/auth/useToken";

export interface TvPlan {
  coded: string;
  name: string;
  network: string;
  price: string;
  type: string;
  discount: string;
}

/** Packages for one cable provider, cheapest first. */
export const useTvPlans = (provider: string | null) => {
  const { token } = useToken();

  return useQuery<TvPlan[], Error>({
    queryKey: ["tv-plans", provider],
    enabled: !!token && !!provider,
    staleTime: 1000 * 60 * 5,
    queryFn: async () => {
      const plans: TvPlan[] = await getTv(provider as string);
      return [...(plans ?? [])].sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
    },
  });
};

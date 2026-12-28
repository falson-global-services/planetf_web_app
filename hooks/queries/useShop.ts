import axiosInstance from "@/lib/axios";
import { BASE_URL } from "@/utils/baseUrl";
import { useQuery } from "@tanstack/react-query";

/** The services staff can switch off, by the names the server uses. */
export type ShopService = "airtime" | "data" | "paytv" | "electricity" | "resultchecker" | "rechargecard" | "airtimeconverter" | "esim";

interface Shop {
  open: number;
  message: string | null;
  services: Partial<Record<ShopService, number>>;
}

/**
 * What staff have switched off. The server refuses those orders itself; this only tells customers before they start.
 * No answer means everything is open.
 */
export const useShop = () =>
  useQuery<Shop | null>({
    queryKey: ["shop"],
    queryFn: async () => {
      try {
        const { data } = await axiosInstance.get(`${BASE_URL}/open`, { timeout: 15000 });
        return data?.success === 1 && data.data ? data.data : null;
      } catch {
        return null;
      }
    },
    staleTime: 30_000,
    // While the website is closed, look again so it opens by itself
    refetchInterval: (query) => (query.state.data?.open === 0 ? 30_000 : 120_000),
  });

export const useServiceOff = () => {
  const { data } = useShop();
  // eSIM is the other way round: closed until the server says it is open
  return (service?: ShopService) => (service === "esim" ? data?.services?.esim !== 1 : !!service && data?.services?.[service] === 0);
};

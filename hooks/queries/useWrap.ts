import { useToken } from "@/hooks/auth/useToken";
import { api } from "@/utils/refills";
import { useQuery } from "@tanstack/react-query";

export type Share = { name: string; share: number };

/** One customer's year. Totals only: no phone numbers, meters or other people. */
export type Wrap = {
  year: number;
  name: string;
  opened?: boolean;
  persona: { key: string; name: string; says: string };
  orders: number;
  first: { day: string; what: string } | null;
  services: Share[];
  networks: Share[];
  months: number[];
  busiest: { month: string; orders: number };
  day: { evening: number; hour: number; weekday: string };
  helped: number;
  money: { spent: number; commission: number; referrals: number };
  /** The picture they uploaded themselves, already small */
  picture?: string | null;
};

/** Null when nothing is showing, when they have too few orders, and on a server that does not have it yet. */
export const useWrap = (withPicture = false) => {
  const { token } = useToken();
  return useQuery<Wrap | null>({
    queryKey: ["wrap", withPicture],
    queryFn: () => api<Wrap | null>("get", `year-wrap${withPicture ? "?picture=1" : ""}`).catch(() => null),
    staleTime: Infinity,
    retry: false,
    enabled: !!token,
  });
};

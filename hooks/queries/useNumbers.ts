import { useToken } from "@/hooks/auth/useToken";
import { remember } from "@/hooks/queries/owned";
import { isOpen, MyNumber, NumberKind, NumberService, NumberShopFront } from "@/utils/numbers";
import { api } from "@/utils/refills";
import { useQuery } from "@tanstack/react-query";

export const useNumberShop = () => useQuery({ queryKey: ["number-shop"], queryFn: () => api<NumberShopFront>("get", "virtual-numbers/shop"), retry: false, enabled: !!useToken().token });

export const useNumberServices = (kind: NumberKind, country: string) =>
  useQuery({
    queryKey: ["number-services", kind, country],
    queryFn: () => api<NumberService[]>("get", `virtual-numbers/services?kind=${kind}&country=${country}`),
    retry: false,
    staleTime: 120_000,
    enabled: !!country,
  });

export const useMyNumbers = () =>
  useQuery({
    queryKey: ["numbers"],
    queryFn: async () => {
      const mine = await api<MyNumber[]>("get", "virtual-numbers");
      remember("virtual_number", mine.length > 0);
      return mine;
    },
    retry: false,
    enabled: !!useToken().token,
    refetchInterval: (query) => (query.state.data?.some(isOpen) ? 20_000 : false),
  });

/** One number, asked again every few seconds until its code is here. The code is not kept once the page is closed. */
export const useNumber = (id: number) =>
  useQuery({
    queryKey: ["number", id],
    queryFn: () => api<MyNumber>("post", `virtual-numbers/${id}/check`),
    retry: 2,
    gcTime: 0,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return !status || status === "waiting" || status === "preparing" ? 6_000 : status === "checking" ? 20_000 : false;
    },
  });

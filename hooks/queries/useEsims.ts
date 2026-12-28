import { useToken } from "@/hooks/auth/useToken";
import { EsimKind, EsimPlan, EsimShopFront, MyEsim } from "@/utils/esims";
import { api } from "@/utils/refills";
import { useQuery } from "@tanstack/react-query";

const OWNS = "pf-has-esim";

/** This phone has seen an eSIM of this customer, so the menu keeps My eSIMs even while selling is off. */
export const hasEsim = () => {
  try {
    return localStorage.getItem(OWNS) === "1";
  } catch {
    return false;
  }
};

export const useEsimShop = () => useQuery({ queryKey: ["esim-shop"], queryFn: () => api<EsimShopFront>("get", "esims/shop"), retry: false, staleTime: 300_000, enabled: !!useToken().token });

export const useEsimPlans = (kind: EsimKind, country?: string) =>
  useQuery({
    queryKey: ["esim-plans", kind, country],
    queryFn: () => api<EsimPlan[]>("get", `esims/plans?kind=${kind}${country ? `&country=${country}` : ""}`),
    retry: false,
    staleTime: 300_000,
    enabled: kind !== "country" || !!country,
  });

export const useEsimTopups = (id: number) => useQuery({ queryKey: ["esim-topups", id], queryFn: () => api<EsimPlan[]>("get", `esims/${id}/topups`), retry: false });

export const useMyEsims = () =>
  useQuery({
    queryKey: ["esims"],
    queryFn: async () => {
      let mine = await api<MyEsim[]>("get", "esims");
      // An order still being prepared is asked about here too (two at a time), so it does not wait for the server to notice
      const waiting = mine.filter((e) => e.status === "preparing").slice(0, 2);
      const fresh = await Promise.all(waiting.map((e) => api<MyEsim>("post", `esims/${e.id}/usage`).catch(() => e)));
      mine = mine.map((e) => fresh.find((f) => f.id === e.id) ?? e);
      try {
        if (mine.length) localStorage.setItem(OWNS, "1");
        else localStorage.removeItem(OWNS);
      } catch {
        // private browsing: the menu just follows the shop
      }
      return mine;
    },
    retry: false,
    enabled: !!useToken().token,
    refetchInterval: (query) => (query.state.data?.some((e) => e.status === "preparing") ? 30_000 : false),
  });

/** One eSIM with its install code, asked again until it is ready. The code is not kept once the page is closed. */
export const useEsim = (id: number) =>
  useQuery({
    queryKey: ["esim", id],
    queryFn: async () => {
      const esim = await api<MyEsim>("get", `esims/${id}`);
      if (esim.status !== "preparing") return esim;
      const fresh = await api<MyEsim>("post", `esims/${id}/usage`).catch(() => esim);
      return fresh.status === "ready" || fresh.status === "active" ? api<MyEsim>("get", `esims/${id}`) : fresh;
    },
    retry: false,
    gcTime: 0,
    refetchInterval: (query) => (query.state.data?.status === "preparing" ? 15_000 : false),
  });

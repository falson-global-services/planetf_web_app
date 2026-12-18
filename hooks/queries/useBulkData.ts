import { useToken } from "@/hooks/auth/useToken";
import type { CGWallet, CGwallets } from "@/types/cg";
import type { Transactions } from "@/types/transaction";
import { api } from "@/utils/refills";
import { useQuery } from "@tanstack/react-query";

/** Data a reseller bought in bulk. Customers know it as the CG wallet. */
export const useBulkWallets = () => useQuery({ queryKey: ["cg", "wallets"], queryFn: () => api<CGwallets[]>("get", "cg-wallets"), enabled: !!useToken().token });

export const useBulkBundles = () =>
  useQuery({ queryKey: ["cg", "bundles"], queryFn: () => api<{ bundles: CGWallet[]; bank: string }>("get", "cg-bundles"), enabled: !!useToken().token });

export const useBulkHistory = () => useQuery({ queryKey: ["cg", "history"], queryFn: () => api<Transactions[]>("get", "cg-transfer-history"), enabled: !!useToken().token });

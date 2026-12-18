import { useToken } from "@/hooks/auth/useToken";
import { getTransaction } from "@/query/getTransactions";
import type { Transactions } from "@/types/transaction";
import { api, Person, RefillsHome, today } from "@/utils/refills";
import { useQuery } from "@tanstack/react-query";

/** The people saved on My People. */
export const usePeople = () =>
  useQuery({ queryKey: ["people"], queryFn: () => api<Person[]>("get", "people"), retry: false, refetchOnWindowFocus: false, enabled: !!useToken().token });

export const useRefills = () =>
  useQuery({ queryKey: ["refills"], queryFn: () => api<RefillsHome>("get", "refills"), retry: false, refetchOnWindowFocus: false, enabled: !!useToken().token });

/** The latest 100 transactions. The home page, the receipts and "bought before" all read from here. */
export const useHistory = () =>
  useQuery<Transactions[]>({
    queryKey: ["transactions", "home"],
    queryFn: async () => (await getTransaction("2024-01-01", today())).data ?? [],
    refetchOnWindowFocus: false,
    enabled: !!useToken().token,
  });

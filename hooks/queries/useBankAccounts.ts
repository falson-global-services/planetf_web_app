import { useToken } from "@/hooks/auth/useToken";
import { getVirtualacount } from "@/query/getVirtualaccounts";
import { useQuery } from "@tanstack/react-query";

export interface BankAccount {
  id: number | string;
  bank_name: string;
  account_number: string;
  account_name: string;
  provider: string;
}

/** The customer's own account numbers for adding money. The server starts making a missing one each time they are read. */
export const useBankAccounts = (checkEvery: number | false = false) => {
  const { token } = useToken();
  return useQuery<BankAccount[]>({ queryKey: ["virtual-accounts"], queryFn: async () => (await getVirtualacount())?.data ?? [], enabled: !!token, refetchInterval: checkEvery });
};

/** Moniepoint accounts come from Monnify. If Monnify gave other banks only, those are what the customer has. */
export const moniepointOf = (accounts: BankAccount[] = []) => accounts.find((a) => /moniepoint/i.test(a.bank_name)) ?? accounts.find((a) => a.provider === "monnify");

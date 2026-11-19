import { useQuery } from "@tanstack/react-query";
import { getElectricity } from "@/query/getElectricity";
import { useToken } from "@/hooks/auth/useToken";

export interface ElectricityProvider {
  code: string;
  name: string;
  network: string;
  discount: string;
}

/** Distribution companies (discos) that can be paid for. */
export const useElectricityProviders = () => {
  const { token } = useToken();

  return useQuery<ElectricityProvider[], Error>({
    queryKey: ["electricity-providers"],
    enabled: !!token,
    staleTime: 1000 * 60 * 10,
    queryFn: async () => (await getElectricity()) ?? [],
  });
};

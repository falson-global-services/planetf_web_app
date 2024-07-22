import { useQuery } from "@tanstack/react-query";
import { useToken } from "../auth/useToken";
import { DataPlans } from "@/types/cg";
import { getDataCategories } from "@/query/getdataCategories";

export const useGetDataCategories = (network: string, cat: string) => {
  const { token } = useToken();

  return useQuery<DataPlans, Error, DataPlans[]>({
    enabled: !!token,
    queryFn: ({ queryKey }) =>
      getDataCategories(queryKey[1] as string, cat as string),
    queryKey: ["network", network],
    staleTime: 1000 * 60 * 5,
  });
};

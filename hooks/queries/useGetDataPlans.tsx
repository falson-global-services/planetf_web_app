import { BuyDataProps } from "@/app/(dashboard)/user/(billspayment)/buy-data/page";
import { useQuery } from "@tanstack/react-query";
import { useToken } from "../auth/useToken";
import { getData } from "@/query/getdata";
import { DataPlans } from "@/types/cg";

export const useGetDataPlans = (category: string) => {
  const { token } = useToken();

  return useQuery<DataPlans, Error, DataPlans[]>({
    enabled: !!token,
    queryFn: ({ queryKey }) => getData(queryKey[1] as string),
    queryKey: ["category", category],
    staleTime: 1000 * 60 * 5,
  });
};

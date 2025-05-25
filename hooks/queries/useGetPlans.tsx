import { getCommissionList } from "@/query/getCommissionList";
import { useToken } from "../auth/useToken";
import { useQuery } from "@tanstack/react-query";
import { getPlanList } from "@/query/getPlanList";

export interface PlanList {
  id: string;
  plan: string;
  amount: string;
  discount: number;
}

export const useGetPlans = () => {
  const { token } = useToken();

  return useQuery<unknown, Error, PlanList[]>({
    enabled: !!token,
    queryFn: () => getPlanList(),
    queryKey: ["plans"],
    staleTime: 1000 * 60 * 5,
  });
};

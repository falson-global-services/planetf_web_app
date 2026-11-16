import { useQueries } from "@tanstack/react-query";
import { getData } from "@/query/getdata";
import { useToken } from "@/hooks/auth/useToken";
import { DATA_NETWORKS } from "@/utils/data/networks";
import type { DataPlanGroup } from "@/types/data";

type PlanGroupResult = { data?: { product_code: string }[] };

const combine = (results: PlanGroupResult[]): DataPlanGroup[] =>
  results.flatMap((result, i) =>
    (result.data ?? []).map((group) => ({
      ...group,
      network: DATA_NETWORKS[i].name,
    })),
  );

/**
 * Plan categories for every network, flattened and tagged with their network,
 * in DATA_NETWORKS order. Uses the same query keys as `useGetDataPlans`, so the
 * cache is shared with it.
 */
export const useAllDataPlans = () => {
  const { token } = useToken();

  return useQueries({
    queries: DATA_NETWORKS.map(({ name }) => ({
      queryKey: ["category", name],
      queryFn: () => getData(name),
      enabled: !!token,
      staleTime: 1000 * 60 * 5,
    })),
    combine,
  });
};

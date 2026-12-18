import { getData } from "@/query/getdata";
import { getDataCategories } from "@/query/getdataCategories";
import type { DataPlan, DataPlanGroup } from "@/types/data";
import { BASE_URL_V3 } from "@/utils/baseUrl";
import { toPlanView } from "@/utils/data/plans";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";

const FRESH_FOR = 1000 * 60 * 5;

/** The groups of plans one network sells: HOT, Gifting and so on. */
export const useDataGroups = (network: string) =>
  useQuery<DataPlanGroup[]>({ queryKey: ["category", network], queryFn: () => getData(network), enabled: !!network, staleTime: FRESH_FOR });

/** This list also says how long each plan lasts. The older list has no durations, so it is only the spare. */
const load = async (network: string, category: string): Promise<(DataPlan & { duration?: string })[]> => {
  try {
    const { data } = await axios.get(`${BASE_URL_V3}/cd/data/${network}/${category}`, { timeout: 20000 });
    if (data?.success === 1 && data.data?.length) return data.data.map((p: DataPlan & { app_price: string }) => ({ ...p, price: p.app_price }));
  } catch {}
  return (await getDataCategories(network, category)) ?? [];
};

/** The plans in one group, cheapest first and ready to show. */
export const useDataPlans = (network: string, category: string) =>
  useQuery({
    queryKey: ["data-plans", network, category],
    queryFn: async () => (await load(network, category)).map(toPlanView).sort((a, b) => Number(a.price) - Number(b.price)),
    enabled: !!network && !!category,
    staleTime: FRESH_FOR,
  });

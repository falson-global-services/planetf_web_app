import { useQuery } from "@tanstack/react-query";
import { getSupport } from "@/query/getSupport";

export const useGetSupport = () => {
  return useQuery<unknown, Error, any>({
    queryFn: () => getSupport(),
    queryKey: ["support"],
    // staleTime: 1000 * 60 * 5,
  });
};

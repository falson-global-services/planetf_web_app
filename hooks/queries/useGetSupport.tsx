import { useQuery } from "@tanstack/react-query";
import { getSupport } from "@/query/getSupport";
import { Support } from "@/app/(auth)/register/page";

export const useGetSupport = () => {
  return useQuery<unknown, Error, Support>({
    queryFn: () => getSupport(),
    queryKey: ["support"],
    // staleTime: 1000 * 60 * 5,
  });
};

import { useToken } from "../auth/useToken";
import { useQuery } from "@tanstack/react-query";
import { getSupport } from "@/query/getSupport";
import { Support } from "@/app/(auth)/register/page";

export const useGetSupport = () => {
  const { token } = useToken();

  return useQuery<unknown, Error, Support>({
    enabled: !!token,
    queryFn: () => getSupport(),
    queryKey: ["support"],
    staleTime: 1000 * 60 * 5,
  });
};

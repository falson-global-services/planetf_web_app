import { useQuery } from "@tanstack/react-query";
import { FaqData, FaqDataArray } from "@/types/auth";
import { useToken } from "../auth/useToken";
import { getFaq } from "@/query/getFaq";

export const useGetFaq = () => {
  const { token } = useToken();

  return useQuery<FaqDataArray, Error, FaqDataArray>({
    enabled: !!token,
    queryFn: () => getFaq(),
    queryKey: ["faq"],
    staleTime: 0,
  });
};

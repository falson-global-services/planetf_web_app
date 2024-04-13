import { useQuery } from "@tanstack/react-query";
import { getUser } from "@/query/getUser";
import { UserProfile } from "@/types/auth";
import { useToken } from "../auth/useToken";
import { getFaq } from "@/query/getFaq";

export const useGetFaq = () => {
  const { token } = useToken();

  return useQuery<UserProfile, Error, UserProfile>({
    enabled: !!token,
    queryFn: () => getFaq(),
    queryKey: ["faq"],
    staleTime: 0,
  });
};

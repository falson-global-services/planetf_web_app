import { useQuery } from "@tanstack/react-query";
import { SliderData } from "@/types/auth";
import { useToken } from "../auth/useToken";
import { getSlider } from "@/query/getSlider";
import { getReferals } from "@/query/getReferals";

export const useReferals = () => {
  const { token } = useToken();

  return useQuery<SliderData[], Error, SliderData[]>({
    enabled: !!token,
    queryFn: () => getReferals(),
    queryKey: ["referals"],
    staleTime: 0,
  });
};

import { useQuery } from "@tanstack/react-query";
import { SliderData } from "@/types/auth";
import { useToken } from "../auth/useToken";
import { getSlider } from "@/query/getSlider";

export const useSliders = () => {
  const { token } = useToken();

  return useQuery<SliderData[], Error, SliderData[]>({
    enabled: !!token,
    queryFn: () => getSlider(),
    queryKey: ["slider"],
    staleTime: 0,
  });
};

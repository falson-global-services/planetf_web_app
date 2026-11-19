import { useQuery } from "@tanstack/react-query";
import { getEducation } from "@/query/getEducation";
import { useToken } from "@/hooks/auth/useToken";

export interface EducationProduct {
  code: string;
  name: string;
  network?: string;
  price: string;
}

/** Result-checker / exam PIN products (WAEC, NECO, ...). */
export const useEducationProducts = () => {
  const { token } = useToken();

  return useQuery<EducationProduct[], Error>({
    queryKey: ["education-products"],
    enabled: !!token,
    staleTime: 1000 * 60 * 10,
    queryFn: async () => (await getEducation()) ?? [],
  });
};

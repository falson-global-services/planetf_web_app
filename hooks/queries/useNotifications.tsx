
import { useToken } from "../auth/useToken";
import { useQuery } from "@tanstack/react-query";
import { AirtimeConverterData } from "@/types/transaction";
import { getNotifications } from "@/query/getNotifications";


export const useNotififcations = () => {
  const { token } = useToken();

  return useQuery<unknown, Error, AirtimeConverterData[]>({
    enabled: !!token,
    queryFn: () => getNotifications(),
    queryKey: ["notifications"],
    staleTime: 1000 * 60 * 5,
  });
};

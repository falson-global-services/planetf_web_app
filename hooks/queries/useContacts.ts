import axiosInstance from "@/lib/axios";
import { BASE_URL_V3 } from "@/utils/baseUrl";
import { useQuery } from "@tanstack/react-query";

interface Contact {
  id: number | string;
  name: string;
  value: string;
}

/** The ways to reach PlanetF, as the admin saved them. */
export const useContacts = () =>
  useQuery({
    queryKey: ["contacts"],
    queryFn: async () => {
      const { data } = await axiosInstance.get<{ success: number; data: Contact[] }>(`${BASE_URL_V3}/support`, { timeout: 30000 });
      if (data?.success !== 1) throw new Error("Contacts did not load");
      return data.data.filter((c) => c.value?.trim());
    },
    staleTime: 1000 * 60 * 30,
  });

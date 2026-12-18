import axiosInstance from "@/lib/axios";
import { BASE_URL } from "@/utils/baseUrl";
import { useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import Cookies from "js-cookie";
import { useEffect, useState } from "react";

export interface Customer {
  customerName: string;
  customerAddress?: string;
  /** the TV package they are on now, when the company tells us */
  bouquet?: string;
}

type Params = { provider: string; number: string; service: "tv" | "electricity" | "mtn-fibre"; type?: string };

const check = async (params: Params): Promise<Customer> => {
  try {
    const { data } = await axiosInstance.post(`${BASE_URL}/validate`, params, { timeout: 45000, headers: { Authorization: `Bearer ${Cookies.get("token")}` } });
    const found = { ...data?.others, ...data?.details };
    const customerName = found.customerName || (typeof data?.data === "string" ? data.data : "");
    if (data?.success === 1 && customerName) {
      return { customerName, customerAddress: found.customerAddress || undefined, bouquet: found.Current_Bouquet || found.currentBouquet || undefined };
    }
    throw new Error(data?.message || "We couldn't find that number. Check it and try again.");
  } catch (e) {
    if (!(e instanceof AxiosError)) throw e;
    if (e.response && e.response.status < 500) throw new Error(e.response.data?.message || "We couldn't find that number. Check it and try again.");
    throw new Error("We couldn't check that number. Check your connection and try again.");
  }
};

/** Finds the name behind a meter, smart card or FibreX number, shortly after the customer stops typing. */
export const useCustomerCheck = (params: Params | null) => {
  const wanted = params ? JSON.stringify(params) : "";
  const [settled, setSettled] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setSettled(wanted), 600);
    return () => clearTimeout(timer);
  }, [wanted]);

  const ready = !!wanted && settled === wanted;
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ["customer", settled],
    queryFn: () => check(JSON.parse(settled)),
    enabled: ready,
    retry: false,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 10,
  });
  return {
    customer: ready ? data : undefined,
    checking: !!wanted && (!ready || isFetching),
    error: ready && !isFetching ? error?.message : undefined,
    retry: refetch,
  };
};

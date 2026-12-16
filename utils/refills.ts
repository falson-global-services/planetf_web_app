import axiosInstance from "@/lib/axios";
import { BASE_URL } from "@/utils/baseUrl";
import { AxiosError } from "axios";
import Cookies from "js-cookie";

export type Frequency = "daily" | "weekly" | "monthly";

export interface Plan {
  id: number;
  mode: "auto" | "remind";
  service: "data" | "airtime";
  network: string;
  product_code: string | null;
  product_name: string;
  amount: number;
  phone: string;
  label: string | null;
  frequency: Frequency;
  next_on: string;
  status: "active" | "paused";
  last: { status: string; note: string | null; at: string } | null;
}

export interface Suggestion {
  service: "data" | "airtime";
  phone: string;
  network: string;
  product_code: string | null;
  product_name: string | null;
  amount: number;
  times: number;
  every_days: number;
  frequency: Frequency;
  start_on: string;
}

export interface RefillsHome {
  plans: Plan[];
  suggestions: Suggestion[];
  auto_buy: boolean;
  has_pin: boolean;
  wallet: number;
  networks: Record<string, string[]>;
  airtime_networks: string[];
}

export interface Person {
  id: number;
  name: string;
  phone: string;
  birth_month: number | null;
  birth_day: number | null;
  remind: boolean;
}

/** Calls the customer's own records on the backend. Errors are always sentences a customer can read. */
export const api = async <T>(method: "get" | "post" | "put" | "delete", path: string, body?: object): Promise<T> => {
  try {
    const { data } = await axiosInstance.request<{ success: number; message?: string; data: T }>({
      method,
      url: `${BASE_URL}/${path}`,
      data: body,
      timeout: 60000,
      headers: { Accept: "application/json", Authorization: `Bearer ${Cookies.get("token")}` },
    });
    if (data?.success === 1) return data.data;
    throw new Error(data?.message || "Something went wrong. Please try again.");
  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const status = error.response?.status ?? 0;
      const reply = error.response?.data;
      // Only sentences our own code wrote for customers: success 0, or a form check (422).
      if (reply?.message && (reply.success === 0 || status === 422)) throw new Error(reply.message);
      if (status === 429) throw new Error("Too many tries. Please wait a minute and try again.");
      throw new Error("We couldn't reach PlanetF. Check your connection and try again.");
    }
    throw error;
  }
};

export const naira = (n: number) => "₦" + Number(n).toLocaleString("en-NG", { maximumFractionDigits: 2 });

export const normalisePhone = (value: string) => {
  let d = value.replace(/\D/g, "");
  if (d.startsWith("234") && d.length === 13) d = "0" + d.slice(3);
  if (d.length === 10 && d[0] !== "0") d = "0" + d;
  return d;
};

export const networkOf = (phone: string, networks: Record<string, string[]>) => {
  const d = normalisePhone(phone);
  let best = "";
  let length = 0;
  Object.entries(networks).forEach(([name, prefixes]) =>
    prefixes.forEach((p) => {
      if (p.length > length && d.startsWith(p)) [best, length] = [name, p.length];
    })
  );
  return best;
};

/** Today in Lagos as YYYY-MM-DD, whatever the phone's own time zone. */
export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });

export const niceDate = (iso: string) => {
  if (iso === today()) return "today";
  return new Date(iso + "T12:00:00").toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short" });
};

export const errorText = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong. Please try again.");

import { countryName } from "@/utils/esims";

export type NumberKind = "real" | "standard";

export interface NumberShopFront {
  countries: string[];
  /** why this customer must verify first, or null */
  verify: string | null;
  /** how many more today; null = no limit */
  left_today: number | null;
}

export interface NumberService {
  code: string;
  name: string;
  price: number;
}

export interface MyNumber {
  id: number;
  ref: string;
  service: string;
  country: string;
  kind: NumberKind;
  phone: string | null;
  price: number;
  /** checking = no code came, and we are confirming the refund */
  status: "preparing" | "waiting" | "received" | "checking" | "refunded";
  seconds_left: number;
  bought_at: string;
  code?: string | null;
  message?: string | null;
}

export const isOpen = (n: MyNumber) => n.status === "preparing" || n.status === "waiting" || n.status === "checking";

export const numberPlace = (n: { country: string }) => (n.country === "US" ? "United States" : countryName(n.country));

/** +12025550198 is easier to read as +1 202 555 0198. Others are kept in groups of three. */
export const nicePhone = (phone: string) =>
  phone.startsWith("+1") && phone.length === 12 ? `+1 ${phone.slice(2, 5)} ${phone.slice(5, 8)} ${phone.slice(8)}` : phone.replace(/^(\+\d{2})(\d{3})(\d{3})(\d+)$/, "$1 $2 $3 $4");

export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

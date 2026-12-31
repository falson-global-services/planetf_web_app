import type { FullTransaction } from "@/utils/receipt";
import { api } from "@/utils/refills";

/** Where one order is, as the backend tells the customer who bought it. */
export interface OrderProgress {
  ref: string;
  state: "checking" | "delivered" | "refunded" | "other";
  paid_at: string | null;
  checked_at: string | null;
  settled_at: string | null;
  refunded_amount: number | null;
  message: string | null;
  can_check: boolean;
  ticket_no: string | null;
}

const BOUGHT = /^(airtime|data|tv|electricity|betting|jamb|rch|rc|airtimepin)(_|$)/i;

/** Something bought from a network or company. Not a funding, a withdrawal, a commission, an eSIM or a virtual number. */
export const isOrder = (t: FullTransaction) => !!t.ref && BOUGHT.test(t.code ?? "");

export const isWaiting = (status = "") => /^(pending|in ?progress)$/i.test(status);

/** Orders that show where they are first, and the receipt second. */
export const hasTracker = (t: FullTransaction) => isOrder(t) && (isWaiting(t.status) || t.status?.toLowerCase() === "reversed");

const path = (ref: string | number) => `orders/${encodeURIComponent(String(ref))}`;
export const orderProgress = (ref: string | number) => api<OrderProgress>("get", `${path(ref)}/progress`);
export const checkOrder = (ref: string | number) => api<OrderProgress>("post", `${path(ref)}/check`);

export const PROBLEMS = ["It has not arrived", "I sent it to the wrong number", "I was charged twice", "Something else"];

export const reportOrder = (ref: string | number, problem: string, more: string) =>
  api<{ ticket_no: string }>("post", "tickets", { transaction_ref: String(ref), message: more.trim() ? `${problem}. ${more.trim()}` : `${problem}.` });

/** The page that sells the same thing again. */
export const buyAgain = (t: FullTransaction) => {
  const kind = (t.code ?? "").split("_")[0].toLowerCase();
  return { airtime: "/user/buy-airtime", data: "/user/buy-data", tv: "/user/buy-tv", electricity: "/user/buy-electricity" }[kind];
};

import axiosInstance from "@/lib/axios";
import { BASE_URL } from "@/utils/baseUrl";
import { AxiosError } from "axios";
import Cookies from "js-cookie";

/**
 * pin: the PIN was refused, so nothing was charged.
 * failed: the backend said no.
 * unsure: no answer came back. The order may have gone through, so the customer must not be told it failed.
 */
export type PayProblem = "pin" | "failed" | "unsure";

export class PayError extends Error {
  constructor(public kind: PayProblem, message: string) {
    super(message);
  }
}

export interface PayReply {
  success?: number;
  message?: string;
  ref?: string | number;
  token?: string;
  /** The wallet was charged and the order is waiting on the network. It must not be bought again. */
  pending?: boolean | number;
  debitAmount?: string | number;
  data?: unknown;
  [key: string]: unknown;
}

const UNSURE = "We lost the connection before PlanetF answered, so your order may have gone through. Check your history before you try again.";
const PENDING = "Your order is pending and we are checking it with the network. Please don't buy it again. You can follow it in your history.";
const CHECK_FIRST = /check your history before/i;
const ALREADY_IN = /duplicate transaction|reference already exist/i;

/**
 * Sends one order to the backend. `retry` means the same order was sent before without an answer: the backend refuses
 * a reference it already has, so that refusal then means the first one went through.
 */
export const pay = async (path: string, body: object, { retry = false, headers = {} }: { retry?: boolean; headers?: Record<string, string> } = {}): Promise<PayReply> => {
  let reply: PayReply | undefined;
  try {
    const response = await axiosInstance.post<PayReply>(`${BASE_URL}${path}`, body, {
      timeout: 120000,
      headers: { Accept: "application/json", Authorization: `Bearer ${Cookies.get("token")}`, ...headers },
    });
    reply = response.data;
  } catch (error) {
    const response = error instanceof AxiosError ? error.response : undefined;
    if (!response || response.status >= 500) throw new PayError("unsure", UNSURE);
    if (response.status === 429) throw new PayError("failed", "Too many tries. Please wait a minute and try again.");
    throw new PayError("failed", response.data?.message || response.data?.error?.message || "That didn't go through. Please try again.");
  }
  if (reply?.success === 1) return reply;
  const message = reply?.message || "That didn't go through. You have not been charged.";
  if (retry && ALREADY_IN.test(message)) return { ...reply, pending: true, message: "Your first try already reached us, so we didn't send it again. Check your history to see how it went." };
  // Only an order that was charged comes back with an amount. It is kept pending, so it is not a failure.
  if (reply?.pending || reply?.debitAmount !== undefined) return { ...reply, pending: true, message: /pending/i.test(message) ? message : PENDING };
  if (CHECK_FIRST.test(message)) throw new PayError("unsure", message);
  if (reply?.success === 5 || /\bpin\b/i.test(message)) throw new PayError("pin", pinMessage(message));
  throw new PayError("failed", message);
};

const pinMessage = (message: string) => {
  if (/default/i.test(message)) return "1234 can't be used. Change your PIN, then try again.";
  if (/valid pin/i.test(message)) return "That PIN is not correct. Try again.";
  return message;
};

/** A token the backend has not received yet comes back as "Token: pending". */
export const cleanToken = (token: unknown) => {
  const text = typeof token === "string" ? token.replace(/^\s*(token|pin)\s*:\s*/i, "").trim() : "";
  return /pending/i.test(text) ? "" : text;
};

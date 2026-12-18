import { api } from "@/utils/refills";

/** The customer's answer to "Want data deals by email?". `ask` is the backend's decision on showing the notice. */
export interface EmailDeals {
  ready: boolean;
  ask: boolean;
  status: "later" | "pending" | "confirmed" | "no" | "unsubscribed";
  email: string;
}

export const EMAIL_DEALS_KEY = ["email-deals"];

export const getEmailDeals = () => api<EmailDeals>("get", "email-deals");

export const answerEmailDeals = (answer: "yes" | "no" | "later", email?: string) =>
  api<EmailDeals>("post", "email-deals", { answer, email, source: "website" });

export const confirmEmailDeals = (token: string) => api<{ confirmed: boolean }>("post", "email-deals/confirm", { token });

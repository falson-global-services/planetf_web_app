import axiosInstance from "@/lib/axios";
import { BASE_URL } from "@/utils/baseUrl";
import { AxiosError } from "axios";
import Cookies from "js-cookie";

const KEY = "pf_claim";
const ONE_HOUR = 60 * 60 * 1000;

/** The same shape as the backend's gift codes. Also keeps anything else out of the address we build from it. */
export const isGiftCode = (code: string) => /^PF-?[A-Z0-9]{4}-?[A-Z0-9]{4}$/i.test(code);

/** Remember the giveaway while someone logs in or joins, which can take several pages. */
export const rememberClaim = (code: string) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ code, at: Date.now() }));
  } catch {}
};

export const forgetClaim = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {}
};

export const pendingClaim = (): string | null => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    return saved && isGiftCode(saved.code) && Date.now() - saved.at < ONE_HOUR ? saved.code : null;
  } catch {
    return null;
  }
};

/**
 * Link back to a "PlanetF customers only" giveaway that proves who the customer is. It works for 30 minutes and only
 * for that giveaway: never store or log it.
 */
export const getClaimLink = async (code: string): Promise<string> => {
  try {
    const { data } = await axiosInstance.post(
      `${BASE_URL}/vouchers/claim-pass`,
      { code },
      { headers: { Accept: "application/json", Authorization: `Bearer ${Cookies.get("token")}` } }
    );
    if (data?.success === 1 && data.data?.url) return data.data.url;
    throw new Error(data?.message || "We couldn't open this giveaway. Please try again.");
  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const status = error.response?.status ?? 0;
      if (status === 401) throw new Error("Please log in again.");
      if (status === 429) throw new Error("Too many tries. Please wait a minute and try again.");
      // 4xx messages are written for customers; 5xx and network errors are not.
      const message = status >= 400 && status < 500 ? error.response?.data?.message : "";
      throw new Error(message || "We couldn't reach PlanetF. Check your connection and try again.");
    }
    throw error;
  }
};

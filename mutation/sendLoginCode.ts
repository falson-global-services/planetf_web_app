import { BASE_URL_V3 } from "@/utils/baseUrl";
import axios from "axios";

/** Emails the 6-digit code for a two-step login. The password step has to come first. */
export const sendLoginCode = async (user_name: string) => {
  let message: string | undefined;
  try {
    const { data } = await axios.post<{ success: number; message?: string }>(`${BASE_URL_V3}/login-2fa-init`, { user_name, type: "email" }, { timeout: 60000 });
    if (data?.success === 1) return;
    message = data?.message;
  } catch {
    // no answer: the sentence below
  }
  throw new Error(message || "We couldn't send your code. Check your connection and try again.");
};

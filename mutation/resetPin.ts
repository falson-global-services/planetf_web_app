import { BASE_URL } from "@/utils/baseUrl";
import axios, { AxiosError } from "axios";

interface ApiResponseType {
  success: number;
  message?: string;
}

const send = async (method: "post" | "put", body: Record<string, string>): Promise<string> => {
  try {
    const { data } = await axios.request<ApiResponseType>({
      method,
      url: `${BASE_URL}/reset-pin`,
      data: body,
      headers: { Accept: "application/json" },
      timeout: 30000,
    });
    if (data?.success === 1) return data.message || "";
    throw new Error(data?.message || "Something went wrong. Please try again.");
  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      if (error.response?.status === 429) {
        throw new Error("Too many tries. Please wait 10 minutes and try again.");
      }
      throw new Error("We couldn't reach PlanetF. Check your connection and try again.");
    }
    throw error;
  }
};

/** Emails a 6-digit code to the customer. It works for 10 minutes. */
export const requestPinReset = (email: string) => send("post", { email });

/** Sets a new transaction PIN with that code. `email` must be the same one the code was sent to. */
export const completePinReset = (email: string, code: string, pin: string) => send("put", { email, code, pin });

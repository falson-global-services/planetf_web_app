import { BvnFormValues, NinFormValues } from "@/models/auth";
import { API_ROOT } from "@/utils/baseUrl";
import Cookies from "js-cookie";
import axios, { AxiosResponse } from "axios";

interface ApiResponseType {
  token: string;
  message: string | undefined;
  success: number | undefined;
  data: any;
}

const check = async (body: object) => {
  let response: AxiosResponse<ApiResponseType>;
  try {
    response = await axios.post(`${API_ROOT}/kycUpdate`, body, { timeout: 120000, headers: { Authorization: `Bearer ${Cookies.get("token")}` } });
  } catch (error: unknown) {
    const reply = axios.isAxiosError(error) ? error.response : undefined;
    // The check costs money and may have gone through, so don't send people straight back to the button
    if (!reply || reply.status >= 500) throw new Error("We lost the connection before we got an answer. Refresh this page to see if you are verified before you try again.");
    if (reply.status === 429) throw new Error("Too many tries. Please wait 10 minutes and try again.");
    throw new Error(reply.data?.message);
  }
  if (response.data?.success !== 1) throw new Error(response.data?.message);
  return { success: true, data: response.data };
};

export const verifyBvn = ({ email, bvn }: BvnFormValues) => check({ email, bvn });
export const verifyNin = ({ email, nin }: NinFormValues) => check({ email, nin });

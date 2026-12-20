import axiosInstance from "@/lib/axios";
import { BASE_URL } from "@/utils/baseUrl";
import { AxiosError } from "axios";
import Cookies from "js-cookie";

/** Finds a PlanetF user by username, email or phone number. */
export const findUser = async (wanted: string) => {
  try {
    const { data } = await axiosInstance.post(`${BASE_URL}/username/validate`, { user_name: wanted }, { timeout: 30000, headers: { Authorization: `Bearer ${Cookies.get("token")}` } });
    if (data?.success === 1) return { wanted, userName: String(data.data), name: String(data.name || data.data) };
  } catch (error) {
    if (error instanceof AxiosError && (!error.response || error.response.status >= 500 || error.response.status === 429)) {
      throw new Error("We couldn't check that name. Wait a moment and try again.");
    }
  }
  throw new Error("No PlanetF customer has that username or phone number.");
};

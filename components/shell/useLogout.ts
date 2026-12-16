import { useQueryClient } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export const useLogout = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  return () => {
    Cookies.remove("token");
    queryClient.clear(); // so the next person on this phone never sees this account
    toast.success("You have logged out");
    router.push("/login");
  };
};

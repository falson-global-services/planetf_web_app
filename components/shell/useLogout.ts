import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export const useLogout = () => {
  const router = useRouter();
  return () => {
    Cookies.remove("token");
    toast.success("You have logged out");
    router.push("/login");
  };
};

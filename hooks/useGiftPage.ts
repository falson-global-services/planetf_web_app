import { getGiftVoucherLink } from "@/mutation/getGiftVoucherLink";
import { track } from "@/utils/pixel";
import { errorText } from "@/utils/refills";
import { useEffect, useState } from "react";
import { toast } from "sonner";

/** Opens the gift page with a fresh one-time link. `opening` is the key of the button that was pressed. */
export const useGiftPage = () => {
  const [opening, setOpening] = useState<string | null>(null);

  useEffect(() => {
    const reset = () => setOpening(null); // the browser's Back button can restore this page mid-load
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const open = async (key: string, personId?: number) => {
    setOpening(key);
    try {
      const link = await getGiftVoucherLink(personId);
      if (key !== "sent") track("InitiateCheckout"); // looking at old gifts is not a purchase
      window.location.assign(link);
    } catch (e) {
      toast.error(errorText(e));
      setOpening(null);
    }
  };
  return { open, opening };
};

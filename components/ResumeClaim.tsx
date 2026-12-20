"use client";

import { forgetGift, pendingGift } from "@/utils/giftReturn";
import { pendingClaim } from "@/utils/giveawayClaim";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Someone who left a giveaway or "Send a gift" to log in or join lands on the dashboard: take them back to it. */
export const ResumeClaim = () => {
  const router = useRouter();
  useEffect(() => {
    const code = pendingClaim();
    const gift = pendingGift();
    forgetGift(); // only once, so nobody is sent there again later
    if (code) router.replace(`/claim/${code}`);
    else if (gift) router.replace("/user/gift-vouchers");
  }, [router]);
  return null;
};

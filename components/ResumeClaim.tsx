"use client";

import { pendingClaim } from "@/utils/giveawayClaim";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Someone who left a giveaway to log in or join lands on the dashboard: take them back to claim it. */
export const ResumeClaim = () => {
  const router = useRouter();
  useEffect(() => {
    const code = pendingClaim();
    if (code) router.replace(`/claim/${code}`);
  }, [router]);
  return null;
};

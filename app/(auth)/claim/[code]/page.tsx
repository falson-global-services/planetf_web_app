"use client";

import AuthLayout from "@/components/AuthLayout";
import { Spinner } from "@/components/Spinner";
import { forgetClaim, getClaimLink, isGiftCode, rememberClaim } from "@/utils/giveawayClaim";
import Cookies from "js-cookie";
import Link from "next/link";
import { useParams } from "next/navigation";
import React, { useCallback, useEffect, useRef, useState } from "react";

const primary =
  "h-[52px] w-full rounded-xl font-semibold text-sm text-white bg-[#164e63] hover:bg-[#0f3d52] flex items-center justify-center focus:outline-none focus:ring-4 focus:ring-[#164e63]/20";
const secondary =
  "h-[52px] w-full rounded-xl font-semibold text-sm text-[#164e63] border border-[#164e63] hover:bg-slate-50 flex items-center justify-center focus:outline-none focus:ring-4 focus:ring-[#164e63]/20";

/** Claiming a "PlanetF customers only" giveaway: log in or join, then go back to the giveaway as yourself. */
const ClaimGiveaway = () => {
  const params = useParams<{ code: string }>();
  const code = params.code.toUpperCase();
  const valid = isGiftCode(code);
  const [state, setState] = useState<"checking" | "login" | "error">("checking");
  const [error, setError] = useState("");
  const started = useRef(false);

  const open = useCallback(async () => {
    setState("checking");
    try {
      const link = await getClaimLink(code);
      forgetClaim();
      window.location.replace(link);
    } catch (e: unknown) {
      // With an ended login, the code stays saved: the shared API client sends them to log in, then they come back.
      if (Cookies.get("token")) forgetClaim();
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setState("error");
    }
  }, [code]);

  useEffect(() => {
    if (started.current || !valid) return;
    started.current = true;
    rememberClaim(code);
    if (Cookies.get("token")) open();
    else setState("login");
  }, [code, open, valid]);

  if (!valid)
    return (
      <AuthLayout title="We couldn't find that giveaway" desc="Check the link and open it again.">
        <Link href="/" className={primary}>
          Go to PlanetF
        </Link>
      </AuthLayout>
    );

  if (state === "login")
    return (
      <AuthLayout
        title="Log in to claim your share"
        desc="This giveaway is for PlanetF customers, one win per account. We'll bring you straight back to it."
      >
        <div className="flex flex-col gap-3">
          <Link href="/login" className={primary}>
            Log in
          </Link>
          <Link href="/register" className={secondary}>
            Join free
          </Link>
        </div>
      </AuthLayout>
    );

  if (state === "error")
    return (
      <AuthLayout title="We can't open this giveaway for you" desc="">
        <p role="alert" className="text-base text-slate-700 -mt-5 mb-7">
          {error}
        </p>
        <div className="flex flex-col gap-3">
          <button type="button" onClick={open} className={primary}>
            Try again
          </button>
          <Link href="/user" className={secondary}>
            Go to my dashboard
          </Link>
        </div>
      </AuthLayout>
    );

  return (
    <AuthLayout title="Taking you to the giveaway" desc="This takes a moment.">
      <div className="flex justify-center py-4 text-[#164e63]">
        <Spinner />
      </div>
    </AuthLayout>
  );
};

export default ClaimGiveaway;

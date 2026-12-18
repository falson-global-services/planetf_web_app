"use client";

import AuthLayout from "@/components/AuthLayout";
import { confirmEmailDeals } from "@/utils/emailDeals";
import { errorText } from "@/utils/refills";
import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useState } from "react";

const primary =
  "h-[52px] w-full rounded-xl font-semibold text-sm text-white bg-[#164e63] hover:bg-[#0f3d52] flex items-center justify-center focus:outline-none focus:ring-4 focus:ring-[#164e63]/20 disabled:opacity-60";

/**
 * Opened from the confirmation email, with the code after the #. Some email apps open links by themselves, so opening
 * this page does nothing: only the button confirms.
 */
const ConfirmEmailDeals = () => {
  const [token, setToken] = useState<string | null>(null);
  const confirm = useMutation({ mutationFn: confirmEmailDeals });
  useEffect(() => setToken(window.location.hash.slice(1)), []);

  if (token === null) return null;

  if (confirm.isSuccess)
    return (
      <AuthLayout title="You're in" desc="We'll email you when there's a new deal.">
        <Link href="/user" className={primary}>
          Go to PlanetF
        </Link>
      </AuthLayout>
    );

  if (!/^[A-Za-z0-9]{48}$/.test(token))
    return (
      <AuthLayout title="This link isn't complete" desc="Go back to the email and tap the button again.">
        <Link href="/" className={primary}>
          Go to PlanetF
        </Link>
      </AuthLayout>
    );

  return (
    <AuthLayout title="Get PlanetF deals by email?" desc="Tap the button to start getting Airtel CG and other offers.">
      {confirm.isError && (
        <p role="alert" className="mb-4 text-sm text-red-700">
          {errorText(confirm.error)}
        </p>
      )}
      <button type="button" disabled={confirm.isPending} onClick={() => confirm.mutate(token)} className={primary}>
        {confirm.isPending ? "Confirming..." : "Yes, send me deals"}
      </button>
    </AuthLayout>
  );
};

export default ConfirmEmailDeals;

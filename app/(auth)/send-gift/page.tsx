"use client";

import AuthLayout from "@/components/AuthLayout";
import { rememberGift } from "@/utils/giftReturn";
import Cookies from "js-cookie";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";

const STEPS = [
  "Create your free account",
  "Add money to your wallet",
  "Pick a gift and a card, then share the link",
];

/** Where people who are not logged in land after "Send a gift". Once they log in or join, they go on to the gift page. */
const SendGift = () => {
  const router = useRouter();
  useEffect(() => {
    if (Cookies.get("token")) router.replace("/user/gift-vouchers");
    else rememberGift();
  }, [router]);

  return (
    <AuthLayout
      title="Send a gift in a few minutes"
      desc="Gift electricity, data, airtime or TV to anyone in Nigeria. They don't need a PlanetF account to open it."
    >
      <ol className="mb-7 flex flex-col gap-3">
        {STEPS.map((step, i) => (
          <li key={step} className="flex items-center gap-3 text-[15px] text-gray-700">
            <span className="grid h-7 w-7 flex-shrink-0 place-items-center rounded-full bg-[#F9D206] text-sm font-bold text-[#222222]">
              {i + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
      <div className="flex flex-col gap-3">
        <Link
          href="/register"
          className="h-[52px] w-full rounded-xl font-semibold text-sm text-white bg-[#164e63] hover:bg-[#0f3d52] flex items-center justify-center focus:outline-none focus:ring-4 focus:ring-[#164e63]/20"
        >
          Create a free account
        </Link>
        <Link
          href="/login"
          className="h-[52px] w-full rounded-xl font-semibold text-sm text-[#164e63] border border-[#164e63] hover:bg-slate-50 flex items-center justify-center focus:outline-none focus:ring-4 focus:ring-[#164e63]/20"
        >
          I have an account
        </Link>
      </div>
      <p className="mt-6 text-center text-sm text-gray-500">If a gift isn&apos;t used, the money comes back to your wallet.</p>
    </AuthLayout>
  );
};

export default SendGift;

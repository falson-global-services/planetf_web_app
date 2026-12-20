"use client";

import { Spinner } from "@/components/Spinner";
import { getGiftVoucherLink } from "@/mutation/getGiftVoucherLink";
import { track } from "@/utils/pixel";
import React, { useEffect, useState } from "react";
import { FiGift } from "react-icons/fi";

const GiftVouchers = () => {
  const [isOpening, setIsOpening] = useState(false);
  const [error, setError] = useState("");

  // Coming back with the browser's Back button can restore this page mid-load: make the button usable again.
  useEffect(() => {
    const reset = () => setIsOpening(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const openGiftPage = async () => {
    setError("");
    setIsOpening(true);
    try {
      const link = await getGiftVoucherLink();
      track("InitiateCheckout");
      window.location.assign(link);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setIsOpening(false);
    }
  };

  return (
    <main className="max-w-xl mx-auto mt-5 bg-white rounded-xl shadow-lg px-5 py-8 md:p-10">
      <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
        <FiGift size={30} aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-bold text-[#164e63] mt-5">Gift Vouchers</h1>
      <p className="text-slate-600 text-base mt-2">
        Send data, airtime, electricity or TV to anyone in Nigeria. They redeem it with a link and don&apos;t need a
        PlanetF account. If a gift isn&apos;t used, the money comes back to your wallet.
      </p>
      <button
        type="button"
        onClick={openGiftPage}
        disabled={isOpening}
        className="mt-7 w-full min-h-[48px] flex items-center justify-center rounded-lg bg-[#164e63] text-white font-semibold hover:opacity-90 disabled:opacity-70"
      >
        {isOpening ? <Spinner /> : "Send or manage gifts"}
      </button>
      <p role="alert" className="text-red-600 text-sm mt-3 empty:hidden">
        {error}
      </p>
      {/* A plain link: /r is the backend's page (see middleware.ts). */}
      <a href="/r" className="inline-block mt-4 py-2 text-[#164e63] font-semibold underline underline-offset-4">
        Redeem a gift code
      </a>
    </main>
  );
};

export default GiftVouchers;

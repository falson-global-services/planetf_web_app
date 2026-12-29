import { PLAY_STORE_URL } from "@/utils/constants";
import React from "react";

export const PlayButton = ({ className = "" }: { className?: string }) => (
  <a
    href={PLAY_STORE_URL}
    className={`inline-flex min-h-[56px] items-center justify-center gap-3 rounded-full bg-black px-7 text-left text-white transition-[background-color,transform] duration-150 hover:bg-[#262626] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 ${className}`}
  >
    <svg viewBox="0 0 512 512" className="h-7 w-7 shrink-0" aria-hidden="true">
      <path fill="#4285F4" d="M47 0C34 6.8 25.3 19.2 25.3 35.3v441.3c0 16.1 8.7 28.500 21.700 35.300l256.600-256z" />
      <path fill="#34A853" d="M325.300 234.300 104.600 13l280.800 161.200z" />
      <path fill="#FBBC04" d="m472.200 225.600-58.900-34.100-65.700 64.500 65.700 64.500 60.100-34.100c18-14.300 18-46.500-1.200-60.800z" />
      <path fill="#EA4335" d="m104.600 499 280.800-161.200-60.100-60.100z" />
    </svg>
    <span className="text-xs leading-4">
      Get it on
      <span className="block text-lg font-semibold leading-5">Google Play</span>
    </span>
  </a>
);

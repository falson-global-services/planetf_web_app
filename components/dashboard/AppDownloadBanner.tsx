"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import google from "@/images/google.svg";
import { PLAY_STORE_URL } from "@/utils/constants";

const DISMISSED_KEY = "planetf_app_banner_dismissed";

const AppDownloadBanner = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(DISMISSED_KEY) !== "1") {
      setVisible(true);
    }
  }, []);

  const dismiss = () => {
    localStorage.setItem(DISMISSED_KEY, "1");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#164e63] text-white rounded-xl pl-5 pr-14 py-4 mb-5">
      <div>
        <p className="font-semibold text-sm sm:text-base">
          Get the PlanetF app
        </p>
        <p className="text-xs sm:text-sm text-white/70">
          Pay bills faster on the go, right from your phone.
        </p>
      </div>

      <a
        href={PLAY_STORE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="shrink-0"
      >
        <Image src={google} alt="Get it on Google Play" className="h-10 w-auto" />
      </a>

      <button
        onClick={dismiss}
        aria-label="Dismiss app download banner"
        className="absolute top-2 right-2 w-11 h-11 shrink-0 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
      >
        <X size={18} />
      </button>
    </div>
  );
};

export default AppDownloadBanner;

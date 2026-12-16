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
    <section className="relative rounded-2xl bg-[#DDEEE6] p-4">
      <h2 className="pr-10 text-[17px] font-semibold">Get the PlanetF app</h2>
      <p className="mb-3 text-sm text-[#3D5A50]">Pay bills from your phone</p>
      <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className="-ml-1.5 inline-block">
        <Image src={google} alt="Get it on Google Play" className="h-11 w-auto" />
      </a>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Hide this"
        className="absolute right-1.5 top-1.5 grid h-11 w-11 place-items-center rounded-full hover:bg-black/5"
      >
        <X size={20} aria-hidden="true" />
      </button>
    </section>
  );
};

export default AppDownloadBanner;

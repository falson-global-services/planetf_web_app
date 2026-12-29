import Image, { StaticImageData } from "next/image";
import React from "react";

/** A phone showing one of our real app screens (the pictures on our Google Play page). */
export const Phone = ({ screen, className = "", priority, sizes = "320px" }: { screen: StaticImageData; className?: string; priority?: boolean; sizes?: string }) => (
  <div aria-hidden="true" className={`select-none rounded-[40px] bg-[#0B1F27] p-[7px] shadow-[0_30px_60px_-15px_rgba(8,38,47,0.55)] ring-1 ring-white/40 ${className}`}>
    <div className="h-full overflow-hidden rounded-[33px] bg-[#F7F7F7]">
      <Image src={screen} alt="" priority={priority} sizes={sizes} className="h-auto w-full" />
    </div>
  </div>
);

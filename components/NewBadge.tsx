import React from "react";

/** Small "New" label for a menu item or tile. */
export const NewBadge = ({ className = "" }: { className?: string }) => (
  <span className={`rounded bg-[#FFF3B8] px-1.5 text-xs font-semibold leading-4 text-[#7A4F00] ${className}`}>New</span>
);

import React from "react";

/** Small "New" label for a menu item or tile. */
export const NewBadge = ({ className = "" }: { className?: string }) => (
  <span className={`rounded-[5px] bg-pf-soft px-1.5 py-px text-[11px] font-semibold leading-4 text-primary ${className}`}>New</span>
);

import React from "react";

/** Small "New" label for a menu item or tile. */
export const NewBadge = ({ className = "" }: { className?: string }) => (
  <span className={`rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold leading-4 text-white ${className}`}>New</span>
);

"use client";

import { Megaphone } from "lucide-react";

/** The announcement set in the admin, in one line. It opens in a pop-up to read in full. */
export const News = ({ text, onRead }: { text?: string; onRead: () => void }) => {
  if (!text?.trim()) return null;
  return (
    <button
      type="button"
      onClick={onRead}
      aria-haspopup="dialog"
      className="flex w-full min-w-0 items-center gap-3 rounded-[18px] border border-pf-line bg-white px-4 py-3 text-left text-sm leading-5 hover:border-pf-field focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:min-h-[64px]"
    >
      <Megaphone size={19} className="shrink-0 text-primary" aria-hidden="true" />
      <span className="line-clamp-2 min-w-0 flex-1 break-words">{text.trim()}</span>
      <span className="shrink-0 font-semibold text-primary">Read</span>
    </button>
  );
};

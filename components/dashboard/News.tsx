"use client";

import { Megaphone } from "lucide-react";
import { useState } from "react";

/** The news message set in the admin. Long ones open in full when tapped. */
export const News = ({ text }: { text?: string }) => {
  const [open, setOpen] = useState(false);
  if (!text?.trim()) return null;
  return (
    <button
      type="button"
      onClick={() => setOpen(!open)}
      aria-expanded={open}
      className="flex w-full items-start gap-3 rounded-2xl bg-white px-4 py-3 text-left text-sm leading-5"
    >
      <Megaphone size={20} className="mt-px shrink-0 text-primary" aria-hidden="true" />
      <span className={`min-w-0 flex-1 whitespace-pre-line break-words ${open ? "" : "line-clamp-3"}`}>{text.trim()}</span>
    </button>
  );
};

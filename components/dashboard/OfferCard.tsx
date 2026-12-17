"use client";

import { BANNER_BASE_URL, WHATSAPP_CHANNEL_URL } from "@/utils/constants";
import { ChevronRight, MessageCircle } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

/** The offer picture set in the admin, with the WhatsApp channel under it. */
export const OfferCard = ({ banner }: { banner?: string }) => {
  const [failed, setFailed] = useState(false);
  return (
    <section className="overflow-hidden rounded-2xl bg-white">
      {banner && !failed && (
        <Image
          src={`${BANNER_BASE_URL}${banner}`}
          alt="Latest offer from PlanetF"
          width={576}
          height={576}
          className="h-auto max-h-[420px] w-full bg-pf-canvas object-contain"
          onError={() => setFailed(true)}
        />
      )}
      <a href={WHATSAPP_CHANNEL_URL} target="_blank" rel="noopener noreferrer" className="flex min-h-[52px] items-center gap-2.5 px-4 font-semibold">
        <MessageCircle size={20} className="text-[#0B6B45]" aria-hidden="true" />
        <span className="flex-1">Join our WhatsApp channel</span>
        <ChevronRight size={18} className="text-pf-muted" aria-hidden="true" />
      </a>
    </section>
  );
};

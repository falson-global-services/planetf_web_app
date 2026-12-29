"use client";
import call from "@/images/call.png";
import facebook from "@/images/facebook.svg";
import mail from "@/images/gmail.svg";
import logo from "@/images/planetf_logo.svg";
import tiktok from "@/images/tiktok.svg";
import whatsapp from "@/images/whatsap.svg";
import x from "@/images/x.svg";
import { BULK_DATA_URL } from "@/utils/constants";
import axios from "axios";
import Image, { StaticImageData } from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";

export interface Support {
  value: string;
  name: string;
  id: string;
}

const BUY = [
  { label: "Airtime", href: "/user/buy-airtime" },
  { label: "Data", href: "/user/buy-data" },
  { label: "Electricity", href: "/user/buy-electricity" },
  { label: "TV", href: "/user/buy-tv" },
  { label: "Exam pins", href: "/user/result-checker" },
  { label: "Airtime to cash", href: "/user/airtime-converter" },
];

const PLANETF = [
  { label: "Send a gift", href: "/user/gift-vouchers" },
  { label: "Never run out", href: "/user/never-run-out" },
  { label: "Refer and earn", href: "/user/refer" },
  { label: "Become a reseller", href: "/user/upgrade" },
  { label: "API for developers", href: "/developers" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms and Conditions", href: "/terms" },
];

const CONTACTS: Record<string, { label: string; icon: StaticImageData; href: (value: string) => string }> = {
  support_call: { label: "Call", icon: call, href: (v) => `tel:${v}` },
  support_email: { label: "Email", icon: mail, href: (v) => `mailto:${v}` },
  support_whatsapp: { label: "WhatsApp", icon: whatsapp, href: (v) => `https://wa.me/${v}` },
  support_whatsapp_channel: { label: "WhatsApp channel", icon: whatsapp, href: (v) => v },
  support_fb: { label: "Facebook", icon: facebook, href: (v) => v },
  support_tiktok: { label: "TikTok", icon: tiktok, href: (v) => v },
  support_twitter: { label: "X", icon: x, href: () => "https://x.com/planetf_ng1" },
};

const ITEM = "inline-flex min-h-[44px] items-center gap-2.5 rounded text-[15px] text-[#C9DADF] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:min-h-[36px]";
const HEAD = "mb-2 font-semibold text-white";

export const Footer = () => {
  const [support, setSupport] = useState<Support[]>([]);

  useEffect(() => {
    axios
      .get(`${process.env.NEXT_PUBLIC_PLANETF_API_V3}/support`)
      .then(({ data }) => {
        if (data?.success === 1 && Array.isArray(data.data)) setSupport(data.data);
      })
      .catch((error) => console.error("Error fetching support data:", error));
  }, []);

  return (
    <footer className="rounded-t-[32px] bg-[#08262F] text-white lg:rounded-t-[40px]">
      <div className="mx-auto w-full max-w-[1200px] px-5 pb-10 pt-16 sm:px-8 lg:pt-20">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[1.6fr_1fr_1.2fr_1fr]">
          <div className="col-span-2 lg:col-span-1">
            <Link href="/" className="inline-flex rounded-full bg-white px-4 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pf-gold">
              <Image src={logo} alt="PlanetF home" className="h-8 w-auto" />
            </Link>
            <p className="mt-4 max-w-[30ch] text-[15px] leading-6 text-[#C9DADF]">Airtime, data, light and TV from one wallet.</p>
          </div>

          <div>
            <h2 className={HEAD}>Buy</h2>
            <ul>
              {BUY.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} prefetch={false} className={ITEM}>
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <a href={BULK_DATA_URL} target="_blank" rel="noopener noreferrer" className={ITEM}>
                  Bulk data
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className={HEAD}>PlanetF</h2>
            <ul>
              {PLANETF.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} prefetch={false} className={ITEM}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div id="contact" className="col-span-2 lg:col-span-1">
            <h2 className={HEAD}>Contact</h2>
            <ul className="grid grid-cols-2 gap-x-6 lg:block">
              {support
                .filter((s) => CONTACTS[s.name] && s.value)
                .map((s) => {
                  const c = CONTACTS[s.name];
                  return (
                    <li key={s.id}>
                      <a href={c.href(s.value)} target="_blank" rel="noopener noreferrer" className={ITEM}>
                        <Image src={c.icon} alt="" width={20} height={20} className="h-5 w-5 rounded-full object-cover" />
                        {c.label}
                      </a>
                    </li>
                  );
                })}
            </ul>
          </div>
        </div>

        <p className="mt-12 border-t border-white/15 pt-6 text-sm leading-6 text-[#A9C0C7]">© {new Date().getFullYear()} Falson Global Services (PlanetF). All rights reserved.</p>
      </div>
    </footer>
  );
};

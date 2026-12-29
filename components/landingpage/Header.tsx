"use client";
import logo from "@/images/planetf_logo.svg";
import { BULK_DATA_URL } from "@/utils/constants";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import css from "./landing.module.css";

// Full addresses, so they also work from the Privacy and Terms pages
const LINKS = [
  { label: "Services", href: "/#services" },
  { label: "Gifts", href: "/#gifts" },
  { label: "Resellers", href: "/#resellers" },
  { label: "Questions", href: "/#questions" },
  { label: "Contact", href: "#contact" },
  { label: "Bulk data", href: BULK_DATA_URL, external: true },
];

const RING = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

export const Header = () => {
  const [open, setOpen] = useState(false);

  // The page appears after the browser has already looked for the section in the address, so go there now
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const links = (className: string) =>
    LINKS.map((l) => (
      <a key={l.label} href={l.href} onClick={() => setOpen(false)} className={`${className} ${RING}`} {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {l.label}
        {l.external && <span className="sr-only">(opens in a new tab)</span>}
      </a>
    ));

  return (
    <header className={`${css.menu} sticky top-3 z-50 mx-auto mt-3 w-[calc(100%-24px)] max-w-[1200px]`}>
      <div className="relative flex h-16 items-center justify-between gap-6 rounded-[32px] bg-white pl-5 pr-3 shadow-[0_8px_30px_rgba(12,52,66,0.12)]">
        <Link href="/" className={`rounded ${RING}`}>
          <Image src={logo} alt="PlanetF home" priority className="h-9 w-auto" />
        </Link>

        <nav aria-label="Main" className="hidden gap-1 lg:flex">
          {links("flex min-h-[44px] items-center rounded-lg px-3 text-[15px] font-medium text-pf-muted transition-colors hover:text-pf-ink")}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link href="/login" className={`flex min-h-[44px] items-center rounded-lg px-3 text-[15px] font-semibold text-pf-ink hover:text-primary ${RING}`}>
            Log in
          </Link>
          <Link
            href="/onboarding"
            className={`hidden min-h-[44px] items-center rounded-full bg-pf-gold px-6 text-[15px] font-semibold text-pf-ink transition-colors hover:bg-[#FFE34D] sm:flex ${RING} focus-visible:ring-offset-2`}
          >
            Create account
          </Link>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className={`grid h-11 w-11 place-items-center rounded-lg text-pf-ink lg:hidden ${RING}`}
          >
            {open ? <X size={24} strokeWidth={1.75} /> : <Menu size={24} strokeWidth={1.75} />}
          </button>
        </div>
      </div>

      {open && (
        <>
          <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => setOpen(false)} className="fixed inset-0 -z-10 cursor-default bg-pf-ink/40 lg:hidden" />
          <nav aria-label="Main" className="absolute inset-x-0 top-full mt-2 flex max-h-[calc(100dvh-96px)] flex-col overflow-y-auto rounded-[28px] bg-white px-5 pb-5 pt-2 shadow-[0_18px_40px_rgba(12,52,66,0.2)] lg:hidden">
            {links("flex min-h-[52px] items-center border-b border-pf-line text-[17px] font-medium text-pf-ink")}
            <Link href="/onboarding" onClick={() => setOpen(false)} className={`mt-5 grid min-h-[52px] shrink-0 place-items-center rounded-full bg-pf-gold font-semibold text-pf-ink sm:hidden ${RING}`}>
              Create account
            </Link>
          </nav>
        </>
      )}
    </header>
  );
};

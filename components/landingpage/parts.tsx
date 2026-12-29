import { Poppins } from "next/font/google";
import React from "react";

/** The page shell only loads one weight, so headings looked smeared. These are the real ones. */
export const landingFont = Poppins({ subsets: ["latin"], weight: ["400", "500", "600"], display: "swap" });

/** How long a part waits for its turn to move */
export const after = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

export const WRAP = "mx-auto w-full max-w-[1200px] px-5 sm:px-8";
export const H2 = "text-balance text-[1.875rem] font-semibold leading-[1.15] tracking-[-0.02em] text-pf-ink sm:text-[2.5rem] lg:text-[3.25rem] lg:leading-[1.1]";

const RING = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
const BUTTON = `inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full px-7 text-base font-semibold transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] ${RING}`;
export const YELLOW = `${BUTTON} bg-pf-gold text-pf-ink hover:bg-[#FFE34D] focus-visible:ring-pf-gold`;
export const ON_DARK = `${BUTTON} border border-white/40 text-white hover:border-white hover:bg-white/10 focus-visible:ring-white`;
export const TEAL = `${BUTTON} bg-primary text-white hover:bg-pf-deep focus-visible:ring-primary`;
export const ON_LIGHT = `${BUTTON} border border-pf-field text-pf-ink hover:border-pf-ink focus-visible:ring-primary`;
export const LINK = `rounded font-semibold text-primary underline decoration-primary/30 underline-offset-4 transition-colors hover:decoration-primary ${RING} focus-visible:ring-primary`;

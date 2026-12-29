import showmax from "@/images/Showax.png";
import aba from "@/images/discos/aba.png";
import aedc from "@/images/discos/aedc.png";
import ekedc from "@/images/discos/ekedc.png";
import ibedc from "@/images/discos/ibedc.png";
import ikedc from "@/images/discos/ikedc.png";
import jed from "@/images/discos/jed.png";
import kaedco from "@/images/discos/kaedco.png";
import kedco from "@/images/discos/kedco.png";
import phed from "@/images/discos/phed.png";
import yedc from "@/images/discos/yedc.png";
import dstv from "@/images/dstv.png";
import gotv from "@/images/gotv.png";
import startimes from "@/images/startimes.png";
import { DATA_NETWORKS } from "@/utils/data/networks";
import { ArrowDown, ArrowRight, BadgeCheck, GraduationCap, Landmark, LucideIcon, Smartphone, Ticket, UserPlus, Wallet } from "lucide-react";
import Image, { StaticImageData } from "next/image";
import Link from "next/link";
import React from "react";
import css from "./landing.module.css";
import { after, H2, WRAP } from "./parts";

const DISCOS: [string, StaticImageData][] = [
  ["Eko Electricity", ekedc],
  ["Abuja Electricity", aedc],
  ["Ibadan Electricity", ibedc],
  ["Port Harcourt Electricity", phed],
  ["Kano Electricity", kedco],
  ["Kaduna Electric", kaedco],
  ["Jos Electricity", jed],
  ["Yola Electricity", yedc],
  ["Aba Electric", aba],
];

const TV: [string, StaticImageData][] = [
  ["DStv", dstv],
  ["GOtv", gotv],
  ["StarTimes", startimes],
  ["Showmax", showmax],
];

const NETWORK_NAMES: Record<string, string> = { GLO: "Glo", AIRTEL: "Airtel", "9MOBILE": "T2, formerly 9mobile" };

const MORE: { icon: LucideIcon; title: string; text: string; href: string; tint: string }[] = [
  { icon: GraduationCap, title: "Exam pins", text: "WAEC scratch cards, JAMB pins and more", href: "/user/result-checker", tint: "bg-pf-tint text-primary" },
  { icon: Ticket, title: "Recharge card pins", text: "Print and sell them in your shop", href: "/user/buy-airtimepin", tint: "bg-pf-tint text-primary" },
  { icon: Wallet, title: "Wallet transfer", text: "Send money to another customer", href: "/user/wallet-transfer", tint: "bg-pf-tint text-primary" },
  { icon: BadgeCheck, title: "Business name check", text: "Know who you are dealing with", href: "/user/biz-verification", tint: "bg-pf-tint text-primary" },
];

/** Visitors who are not logged in are sent to the login page by middleware.ts, so these pages are not loaded early. */
const Tile = ({ href, title, text, action, className, dark, wait = 0, children }: { href: string; title: string; text: string; action: string; className: string; dark?: boolean; wait?: number; children: React.ReactNode }) => (
  <Link
    href={href}
    prefetch={false}
    data-show
    style={after(wait)}
    className={`group relative flex min-w-0 flex-col overflow-hidden rounded-[32px] p-6 transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_24px_48px_-20px_rgba(12,52,66,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:p-8 ${className}`}
  >
    <h3 className={`text-[1.5rem] font-semibold leading-8 tracking-[-0.015em] sm:text-[1.75rem] ${dark ? "text-white" : "text-pf-ink"}`}>{title}</h3>
    <p className={`mt-2 max-w-[36ch] text-balance leading-7 ${dark ? "text-[#C9DADF]" : "text-[#33505A]"}`}>{text}</p>
    <div className="my-auto py-7">{children}</div>
    <span className={`inline-flex items-center gap-3 font-semibold ${dark ? "text-white" : "text-pf-ink"}`}>
      <span className={`grid h-10 w-10 place-items-center rounded-full transition-transform duration-200 group-hover:translate-x-1 ${dark ? "bg-pf-gold text-pf-ink" : "bg-pf-ink text-white"}`}>
        <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
      </span>
      {action}
    </span>
  </Link>
);

const PAPER = "rounded-[20px] bg-white shadow-[0_12px_30px_-12px_rgba(12,52,66,0.3)]";

export const OurServices = () => (
  <section id="services" className={`${WRAP} scroll-mt-[-78px] py-20 lg:py-28`}>
    <div data-show className="mx-auto max-w-[44rem] text-center">
      <h2 className={H2}>Everything you pay for, in one place</h2>
      <p className="mx-auto mt-4 max-w-[34rem] text-balance text-[1.0625rem] leading-7 text-pf-muted sm:text-lg sm:leading-8">Add money to your wallet once, then buy any of these in a few taps.</p>
    </div>

    <div className="mt-10 grid gap-4 md:grid-cols-2 lg:mt-14 lg:grid-cols-6 lg:gap-5">
      <Tile href="/user/buy-data" title="Data" text="Every network, for you or someone you love." action="Buy data" className="bg-pf-gold lg:col-span-3">
        <ul className="flex flex-wrap gap-2.5 sm:gap-3">
          {DATA_NETWORKS.map((n, i) => (
            <li key={n.name} style={after(350 + i * 90)} className={`${css.pop} grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full bg-white sm:h-16 sm:w-16`}>
              <Image src={n.image} alt={NETWORK_NAMES[n.name] ?? n.name} className={n.name === "9MOBILE" ? "h-1/2 w-1/2 object-contain" : "h-full w-full object-cover"} />
            </li>
          ))}
        </ul>
        <div aria-hidden="true" className="mt-6 grid grid-cols-3 gap-2.5 sm:gap-3">
          {[
            ["1GB", "7 days"],
            ["5GB", "30 days"],
            ["20GB", "30 days"],
          ].map(([size, time], i) => (
            <span key={size} style={after(i === 1 ? 1000 : 700)} className={`${css.pop} rounded-[18px] px-3 py-4 text-center ${i === 1 ? "bg-pf-ink text-white shadow-[0_14px_30px_-10px_rgba(12,52,66,0.6)]" : "bg-white/70 text-pf-ink"}`}>
              <span className="block text-xl font-semibold sm:text-2xl">{size}</span>
              <span className={`text-[13px] ${i === 1 ? "text-white/80" : "text-[#4F4A2B]"}`}>{time}</span>
            </span>
          ))}
        </div>
      </Tile>

      <Tile href="/user/buy-electricity" title="Electricity" text="We show the name on the meter before you pay." action="Buy light" dark wait={120} className="bg-[linear-gradient(150deg,#1F6A7F,#0C3442)] lg:col-span-3">
        <div className="grid items-center gap-5 sm:grid-cols-[1fr_1.05fr] md:grid-cols-1 lg:grid-cols-[1fr_1.05fr]">
          <div aria-hidden="true" className="drop-shadow-[0_14px_20px_rgba(12,52,66,0.22)] transition-transform duration-200 group-hover:-rotate-2 sm:-rotate-3">
            <div className={css.print}>
            <div className="rounded-t-lg bg-[#FFFDF6] p-4">
              <div className="flex items-center gap-2.5 text-[13px] font-semibold leading-4 text-pf-ink">
                <Image src={ikedc} alt="" className="h-8 w-auto" />
                <span>
                  Ikeja Electric
                  <span className="block text-xs font-normal text-pf-muted">Your token</span>
                </span>
              </div>
              <p className="mt-3 text-[1.1875rem] font-semibold leading-7 tabular-nums text-pf-ink">
                4821 0937
                <br />
                5516 2048
              </p>
            </div>
            <div className={`${css.torn} bg-[#FFFDF6]`} />
            </div>
          </div>
          <ul className="grid grid-cols-3 gap-2">
            {/* Port Harcourt has a white bolt, so its tile is not white */}
            {DISCOS.map(([name, logo], i) => (
              <li key={name} style={after(500 + i * 60)} className={`${css.pop} grid h-[52px] place-items-center rounded-[14px] px-1.5 ${name.startsWith("Port") ? "bg-[#CFE3D6]" : "bg-white"}`}>
                <Image src={logo} alt={name} className="h-8 w-auto max-w-full object-contain" />
              </li>
            ))}
          </ul>
        </div>
      </Tile>

      <Tile href="/user/buy-tv" title="TV" text="Renew your package before the match starts." action="Pay for TV" className="bg-pf-tint lg:col-span-2">
        <ul className="grid grid-cols-2 gap-2.5">
          {TV.map(([name, logo], i) => (
            <li key={name} style={after(300 + i * 110)} className={`${css.pop} ${PAPER} flex items-center gap-2.5 p-2.5 text-sm font-semibold text-pf-ink lg:flex-col lg:gap-1 xl:flex-row xl:gap-2.5`}>
              <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full">
                <Image src={logo} alt="" className={name === "Showmax" ? "h-auto w-4/5" : "h-full w-full object-cover"} />
              </span>
              <span className="min-w-0 truncate">{name}</span>
            </li>
          ))}
        </ul>
      </Tile>

      <Tile href="/user/buy-airtime" title="Airtime" text="Top up any line in Nigeria, any time of day." action="Buy airtime" wait={120} className="bg-pf-tint lg:col-span-2">
        <div aria-hidden="true" className={`${PAPER} p-4`}>
          <div className="flex items-center gap-3">
            <Image src={DATA_NETWORKS[0].image} alt="" className="h-10 w-10 rounded-full" />
            <span className="text-sm font-semibold text-pf-ink">
              Mum
              <span className="block text-[13px] font-normal text-pf-muted">0803 000 0000</span>
            </span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-sm font-semibold tabular-nums text-pf-ink">
            <span style={after(500)} className={`${css.pop} rounded-xl bg-pf-canvas py-2.5`}>₦200</span>
            <span style={after(800)} className={`${css.pop} rounded-xl bg-pf-gold py-2.5`}>₦500</span>
            <span style={after(600)} className={`${css.pop} rounded-xl bg-pf-canvas py-2.5`}>₦1,000</span>
          </div>
        </div>
      </Tile>

      <Tile href="/user/airtime-converter" title="Airtime to cash" text="Loaded too much? Turn it back into money." action="Convert airtime" wait={240} className="bg-pf-tint md:col-span-2 lg:col-span-2">
        <div aria-hidden="true" className="relative grid gap-2.5 md:grid-cols-2 lg:grid-cols-1">
          <span className={`${PAPER} flex items-center gap-3 p-3 text-sm font-semibold text-pf-ink`}>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-pf-tint text-primary">
              <Smartphone size={19} strokeWidth={1.75} />
            </span>
            Extra airtime
          </span>
          <span style={after(900)} className={`${css.pop} absolute left-1/2 top-1/2 z-10 -ml-[18px] -mt-[18px] grid h-9 w-9 place-items-center rounded-full bg-primary text-white ring-4 ring-pf-tint`}>
            <ArrowDown size={17} strokeWidth={2.25} className="md:-rotate-90 lg:rotate-0" />
          </span>
          <span style={after(1150)} className={`${css.pop} ${PAPER} flex items-center gap-3 p-3 text-sm font-semibold text-pf-ink md:pl-8 lg:pl-3`}>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-pf-tint text-primary">
              <Landmark size={19} strokeWidth={1.75} />
            </span>
            Money in your bank or wallet
          </span>
        </div>
      </Tile>
    </div>

    <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:mt-5 lg:grid-cols-4 lg:gap-5">
      {MORE.map(({ icon: Icon, title, text, href, tint }, i) => (
        <li key={title} data-show style={after(i * 90)}>
          <Link
            href={href}
            prefetch={false}
            className="flex h-full items-center gap-4 rounded-[24px] border border-pf-line bg-white p-5 transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_18px_36px_-18px_rgba(12,52,66,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:flex-col lg:items-start lg:p-6"
          >
            <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${tint}`}>
              <Icon size={24} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span>
              <span className="block font-semibold text-pf-ink">{title}</span>
              <span className="block text-[15px] leading-6 text-pf-muted">{text}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
    <Link
      href="/user/refer"
      prefetch={false}
      data-show
      className="group mt-4 flex items-center gap-4 rounded-[24px] bg-[#FFF3B0] p-5 transition-colors hover:bg-[#FFEB85] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:px-6 lg:mt-5"
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-primary">
        <UserPlus size={24} strokeWidth={1.75} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1 text-[15px] leading-6 text-[#4F4A2B]">
        <span className="block text-base font-semibold text-pf-ink">Refer and earn</span>
        Invite a friend and get a bonus when they add money.
      </span>
      <ArrowRight size={20} strokeWidth={2} aria-hidden="true" className="shrink-0 text-pf-ink transition-transform duration-200 group-hover:translate-x-1" />
    </Link>
  </section>
);

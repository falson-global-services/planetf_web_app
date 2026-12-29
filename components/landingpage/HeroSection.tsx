import airtel from "@/images/airtel.png";
import airtime from "@/images/app/airtime.webp";
import home from "@/images/app/home.webp";
import services from "@/images/app/services.webp";
import ibedc from "@/images/discos/ibedc.png";
import ikedc from "@/images/discos/ikedc.png";
import kedco from "@/images/discos/kedco.png";
import yedc from "@/images/discos/yedc.png";
import dstv from "@/images/dstv.png";
import glo from "@/images/glo.png";
import gotv from "@/images/gotv.png";
import mtn from "@/images/mtn.png";
import startimes from "@/images/startimes.png";
import t2 from "@/images/t2.svg";
import { ArrowRight, Gift, Zap } from "lucide-react";
import Image, { StaticImageData } from "next/image";
import Link from "next/link";
import React from "react";
import { Phone } from "./Phone";
import { PlayButton } from "./PlayButton";
import css from "./landing.module.css";
import { after, WRAP, YELLOW } from "./parts";

// true: the logo already is a full circle
const LOGOS: [StaticImageData, boolean][] = [
  [mtn, true],
  [ikedc, false],
  [dstv, true],
  [ibedc, false],
  [glo, true],
  [yedc, false],
  [airtel, true],
  [startimes, true],
  [kedco, false],
  [t2, false],
  [gotv, true],
];

const HEADLINE = ["Take", "control", "of", "your", "bills", "and", "save"];

const Note = ({ icon, top, under, className, wait }: { icon: React.ReactNode; top: string; under: string; className: string; wait: number }) => (
  <div className={`absolute z-30 ${className}`}>
    <div className={css.note} style={after(wait)}>
      <div className={`${css.float} flex items-center gap-3 rounded-[20px] bg-white p-3 pr-5 text-left shadow-[0_18px_40px_-10px_rgba(8,38,47,0.4)]`}>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-pf-gold text-pf-ink sm:h-11 sm:w-11">{icon}</span>
        <span className="whitespace-nowrap text-[13px] font-semibold leading-5 text-pf-ink sm:text-[15px]">
          {top}
          <span className="block text-xs font-normal leading-4 text-pf-muted sm:text-[13px]">{under}</span>
        </span>
      </div>
    </div>
  </div>
);

export const HeroSection = () => (
  <section id="home" className={`${css.sky} -mt-[88px] overflow-hidden rounded-b-[32px] pt-[88px] text-center lg:rounded-b-[56px]`}>
    <div className={`${WRAP} relative z-30 pt-10 sm:pt-14`}>
      <a
        href="#gifts"
        className={`${css.first} group inline-flex min-h-[44px] items-center gap-2.5 rounded-full bg-white/80 py-1.5 pl-2 pr-4 text-left text-sm font-medium text-pf-ink transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}
      >
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#065F46] text-white">
          <Gift size={16} strokeWidth={2} aria-hidden="true" />
        </span>
        Send light or data as a gift
        <ArrowRight size={16} aria-hidden="true" className="shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
      </a>
      <h1 className="mx-auto mt-6 max-w-[15ch] text-balance text-[2.5rem] font-semibold leading-[1.08] tracking-[-0.035em] text-[#0C3442] sm:text-[3.75rem] lg:max-w-[17ch] lg:text-[4.5rem]">
        {HEADLINE.map((w, i) => (
          <React.Fragment key={w}>
            <span className={css.word} style={after(100 + i * 80)}>
              {w}
            </span>{" "}
          </React.Fragment>
        ))}
        <span className={`${css.word} relative`} style={after(660)}>
          <span aria-hidden="true" className={`${css.marker} absolute inset-x-[-0.1em] bottom-[0.06em] h-[0.42em] rounded-full bg-pf-gold`} />
          <span className="relative">cash</span>
        </span>
      </h1>
      <p className={`${css.first} mx-auto mt-5 max-w-[34rem] text-balance text-[1.0625rem] leading-7 text-[#2B4B56] sm:text-xl sm:leading-8`} style={after(500)}>
        Airtime, data, light and TV from one wallet. Most orders arrive in seconds.
      </p>
      <div className={`${css.first} mx-auto mt-8 flex max-w-[22rem] flex-col justify-center gap-3 sm:max-w-none sm:flex-row`} style={after(620)}>
        <Link href="/onboarding" className={`${YELLOW} min-h-[56px]`}>
          Create an account
        </Link>
        <PlayButton />
      </div>
      <p className={`${css.first} mt-5 text-[15px] text-[#2B4B56]`} style={after(740)}>
        <span className="font-semibold text-[#0C3442]">20,000+</span> happy customers
      </p>
    </div>

    <div aria-hidden="true" data-lean className={`${css.scene} relative mx-auto mt-8 h-[372px] max-w-[1200px] sm:h-[470px] lg:h-[510px]`}>
      <div className={css.orbit}>
        {LOGOS.map(([logo, round], i) => (
          <span key={i} className={css.body} style={{ "--at": `${(360 / LOGOS.length) * i - 50}deg` } as React.CSSProperties}>
            <span className={`${css.upright} grid h-12 w-12 place-items-center overflow-hidden rounded-full bg-white shadow-[0_8px_20px_rgba(12,52,66,0.18)] sm:h-[72px] sm:w-[72px]`}>
              <Image src={logo} alt="" className={round ? "h-full w-full object-cover" : "h-3/5 w-3/4 object-contain"} />
            </span>
          </span>
        ))}
      </div>
      <div className={css.planet} />

      <div className={`${css.lean} absolute left-1/2 top-[110px] hidden w-[230px] -ml-[330px] sm:block lg:top-[100px] lg:-ml-[410px] lg:w-[270px]`} style={{ "--by": "-22px" } as React.CSSProperties}>
        <div className={css.phoneLeft}>
          <Phone screen={airtime} className="-rotate-[9deg]" sizes="270px" />
        </div>
      </div>
      <div className={`${css.lean} absolute left-1/2 top-[110px] hidden h-[600px] w-[230px] ml-[100px] sm:block lg:top-[100px] lg:ml-[140px] lg:w-[270px]`} style={{ "--by": "-22px" } as React.CSSProperties}>
        <div className={`${css.phoneRight} h-full`}>
          <Phone screen={services} className="h-full rotate-[9deg]" sizes="270px" />
        </div>
      </div>
      <div className={`${css.lean} absolute left-1/2 top-3 z-10 -ml-[125px] w-[250px] sm:-ml-[155px] sm:w-[310px] lg:-ml-[168px] lg:w-[336px]`}>
        <div className={css.phone}>
          <Phone screen={home} priority sizes="336px" className="rounded-b-none pb-0 [&>div]:rounded-b-none" />
        </div>
      </div>

      <Note icon={<Zap size={20} strokeWidth={1.75} />} top="Light token delivered" under="4821 0937 5516 2048" className="bottom-[98px] left-3 sm:bottom-auto sm:left-[1%] sm:top-[40px] lg:left-[9%]" wait={1900} />
      <Note icon={<Gift size={20} strokeWidth={1.75} />} top="Ada sent you a gift" under="Tap to open it" className="bottom-[14px] right-3 sm:bottom-[60px] sm:right-[1%] lg:right-[6%]" wait={2300} />
    </div>
  </section>
);

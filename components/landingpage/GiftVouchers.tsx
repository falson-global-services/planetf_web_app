"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";

type Card = { art: string; title: string; value: string; message: string; from: string; colours: string };

const CARDS: Record<string, Card> = {
  xmas: { art: "xmas", title: "Electricity for Mum", value: "₦5,000 electricity", message: "Merry Christmas, Mum! Light is on me this year.", from: "Tola", colours: "#b91c1c, #7f1d1d" },
  ny: { art: "ny", title: "Data for Emeka", value: "5GB data", message: "Happy New Year! Let's talk more this year.", from: "Ada", colours: "#0f766e, #134e4a" },
  val: { art: "val", title: "Airtime for Bola", value: "₦2,000 airtime", message: "Happy Valentine's Day, my love.", from: "Femi", colours: "#db2777, #9d174d" },
  bday: { art: "bday", title: "Data for Tolu", value: "10GB data", message: "Happy birthday! Have the best day.", from: "Ada", colours: "#ec4899, #be185d" },
  family: { art: "family", title: "TV for the family", value: "TV package", message: "Enjoy movie night. Love you all!", from: "Uncle Ben", colours: "#ea580c, #9a3412" },
};

/** The card in front follows the season, so the page never shows Christmas in March. */
const frontCard = (now: Date): Card => {
  const month = now.getMonth() + 1;
  const day = now.getDate();
  if (month === 12 && day <= 26) return CARDS.xmas;
  if (month === 12 || (month === 1 && day <= 10)) return CARDS.ny;
  if (month === 2 && day <= 14) return CARDS.val;
  return CARDS.bday;
};

const GiftCard = ({ card, className = "" }: { card: Card; className?: string }) => (
  <div
    className={`flex h-[370px] w-[262px] flex-col rounded-[22px] p-5 text-left text-white shadow-2xl ${className}`}
    style={{ background: `linear-gradient(150deg, ${card.colours})` }}
  >
    <p className="text-lg font-bold leading-tight">{card.title}</p>
    <p className="mt-1 text-sm opacity-90">{card.value}</p>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={`/gifts/${card.art}.svg`} alt="" width={222} height={189} className="my-auto w-full" />
    <div className="rounded-xl border border-white/30 bg-white/15 p-3">
      <p className="text-sm font-semibold leading-snug">{card.message}</p>
      <p className="mt-2 text-xs opacity-90">From {card.from}</p>
    </div>
  </div>
);

const POINTS = [
  { title: "Pick what they need", text: "Light, data, airtime or a TV package." },
  { title: "Make it yours", text: "33 card designs, your message and even a photo." },
  { title: "They just tap to open", text: "No PlanetF account needed. Unused gifts come back to your wallet." },
];

export const GiftVouchers = () => {
  const [front, setFront] = useState<Card>(CARDS.bday);
  useEffect(() => setFront(frontCard(new Date())), []);
  const back = front === CARDS.bday ? CARDS.xmas : CARDS.bday;

  return (
    <section
      id="gifts"
      className="relative z-10 mx-auto mt-10 max-w-[1200px] scroll-mt-24 overflow-hidden rounded-[24px] bg-[#065f46] px-6 pb-12 pt-12 text-white lg:mb-28 lg:mt-20 lg:px-16 lg:py-16 max-lg:mb-28 max-lg:rounded-[34px]"
    >
      <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <h2 className="text-[2.4rem] font-bold leading-[1.1] tracking-tight lg:text-[3.6rem]">
            Can&apos;t be there?
            <br />
            <span className="text-[#F9D206]">Send light.</span>
          </h2>
          <p className="mt-5 max-w-[30rem] text-lg leading-relaxed text-emerald-50">
            Now you can gift electricity, data, airtime or TV to the people you love, wrapped in a beautiful card they
            open on their phone.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/user/gift-vouchers"
              prefetch={false} // visitors are not logged in, so it would only load the login page
              className="inline-flex min-h-[54px] items-center justify-center rounded-full bg-[#F9D206] px-8 text-lg font-bold text-[#222222] hover:bg-yellow-300"
            >
              Send a gift
            </Link>
            {/* A plain link: /r is the backend's page (see middleware.ts). */}
            <a
              href="/r"
              className="inline-flex min-h-[54px] items-center justify-center rounded-full border border-white/60 px-8 text-lg font-semibold hover:bg-white/10"
            >
              Redeem a gift
            </a>
          </div>
        </div>

        <div className="relative mx-auto h-[420px] w-full max-w-[400px]" aria-hidden="true">
          <GiftCard card={CARDS.family} className="absolute left-1/2 top-5 -ml-[175px] -rotate-[11deg] opacity-95" />
          <GiftCard card={back} className="absolute left-1/2 top-5 -ml-[87px] rotate-[11deg] opacity-95" />
          <GiftCard card={front} className="absolute left-1/2 top-4 -ml-[131px]" />
        </div>
      </div>

      <ul className="mt-10 grid gap-6 border-t border-white/20 pt-8 md:grid-cols-3">
        {POINTS.map((point) => (
          <li key={point.title}>
            <p className="text-lg font-semibold">{point.title}</p>
            <p className="mt-1 text-emerald-100">{point.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
};

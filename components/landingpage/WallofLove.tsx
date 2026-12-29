import React from "react";
import { after, H2, WRAP } from "./parts";

type Review = { name: string; comment: string; tint: string };
const LEAD: Review = { name: "Amoo John", comment: "As a reseller, this App is really helping my finances. Accurate, swift and trustworthy...", tint: "bg-white text-pf-ink" };
const LEFT: Review[] = [
  { name: "Favour Ajose", comment: "Planet F is an amazing app. You get to pay your bills swiftly and at cheaper prices.", tint: "bg-pf-tint text-primary" },
  { name: "Ibironke Johnson", comment: "The app is very good, easy to use and trusted for Bill payments.", tint: "bg-pf-tint text-primary" },
];
const RIGHT: Review[] = [
  { name: "Stella Damola", comment: "It has been a smooth experience for me, fast and effective", tint: "bg-pf-tint text-primary" },
  { name: "Anwuli Happy Onyemari", comment: "This is a very good App. Easy to use and you can generate transaction receipt even after so many days. Nice one!!!", tint: "bg-pf-tint text-primary" },
];

const Who = ({ r, extra }: { r: Review; extra?: string }) => (
  <figcaption className="mt-6 flex items-center gap-3 font-semibold text-pf-ink">
    <span aria-hidden="true" className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${r.tint}`}>
      {r.name[0]}
    </span>
    <span className="leading-5">
      {r.name}
      {extra && <span className="block text-sm font-normal">{extra}</span>}
    </span>
  </figcaption>
);

const Column = ({ reviews, from }: { reviews: Review[]; from: string }) => (
  <div className="grid content-stretch gap-4 lg:gap-5">
    {reviews.map((r, i) => (
      <figure key={r.name} data-show data-from={from} style={after(i * 150)} className="flex flex-col justify-between rounded-[28px] bg-white p-6 shadow-[0_18px_44px_-26px_rgba(12,52,66,0.4)] sm:p-7">
        <blockquote className="leading-7 text-pf-ink">{r.comment}</blockquote>
        <Who r={r} />
      </figure>
    ))}
  </div>
);

export const WallofLove = () => (
  <section className="bg-[linear-gradient(180deg,#FFFFFF,#E6F4F5_30%,#E6F4F5_75%,#FFFFFF)] py-20 lg:py-28">
    <div className={WRAP}>
      <h2 data-show className={`${H2} text-center`}>What customers say</h2>
      <div className="mt-10 grid gap-4 lg:mt-14 lg:grid-cols-[1fr_1.15fr_1fr] lg:gap-5">
        <Column reviews={LEFT} from="left" />
        <figure data-show data-from="small" className="order-first flex flex-col justify-between rounded-[32px] bg-pf-gold p-7 text-pf-ink shadow-[0_24px_50px_-26px_rgba(107,82,0,0.7)] sm:p-10 lg:order-none">
          <blockquote className="text-balance text-[1.75rem] font-semibold leading-[1.28] tracking-[-0.02em] sm:text-[2.25rem]">{LEAD.comment}</blockquote>
          <Who r={LEAD} extra="Reseller" />
        </figure>
        <Column reviews={RIGHT} from="right" />
      </div>
    </div>
  </section>
);

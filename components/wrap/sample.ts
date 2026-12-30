import type { Wrap } from "@/hooks/queries/useWrap";

/** A made-up customer, for staff who want to see how a Wrap looks. */
export const sampleWrap = (): Wrap => ({
  year: new Date().getMonth() < 3 ? new Date().getFullYear() - 1 : new Date().getFullYear(),
  name: "Adaeze",
  persona: { key: "data-lover", name: "The Data Lover", says: "Most of your year went on data." },
  orders: 214,
  first: { day: "3 January", what: "MTN data" },
  services: [{ name: "Data", share: 58 }, { name: "Airtime", share: 24 }, { name: "Electricity", share: 11 }, { name: "TV", share: 7 }],
  networks: [{ name: "MTN", share: 71 }, { name: "Airtel", share: 18 }, { name: "Glo", share: 8 }, { name: "T2", share: 3 }],
  months: [9, 11, 14, 12, 16, 15, 19, 31, 22, 20, 24, 21],
  busiest: { month: "August", orders: 31 },
  day: { evening: 62, hour: 21, weekday: "Friday" },
  helped: 17,
  money: { spent: 186400, commission: 4120, referrals: 2500 },
});

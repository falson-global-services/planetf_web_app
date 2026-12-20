import { Person, today } from "@/utils/refills";

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** Days until the next birthday; null when it isn't saved. */
export const daysLeft = (p: Person) => {
  if (!p.birth_month || !p.birth_day) return null;
  const [y, m, d] = today().split("-").map(Number);
  const now = Date.UTC(y, m - 1, d);
  const on = (year: number) => {
    const feb29 = p.birth_month === 2 && p.birth_day === 29 && new Date(Date.UTC(year, 1, 29)).getUTCMonth() !== 1;
    return Date.UTC(year, p.birth_month! - 1, feb29 ? 28 : p.birth_day!);
  };
  return Math.round(((on(y) < now ? on(y + 1) : on(y)) - now) / 864e5);
};

export const birthdayText = (p: Person) => {
  const days = daysLeft(p);
  if (days === null) return "No birthday saved";
  if (days === 0) return "Birthday today";
  if (days === 1) return "Birthday tomorrow";
  const date = `${p.birth_day} ${MONTHS[p.birth_month! - 1]}`;
  return days <= 30 ? `Birthday in ${days} days, ${date}` : `Birthday ${date}`;
};

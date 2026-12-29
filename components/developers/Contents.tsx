"use client";
import { ChevronDown } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";

export type Group = { title: string; links: { id: string; title: string }[] };

const RING = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

/** The list of parts: at the side on a computer, a bar that opens on a phone. It marks the part being read. */
export const Contents = ({ groups }: { groups: Group[] }) => {
  const [now, setNow] = useState(groups[0].links[0].id);
  const menu = useRef<HTMLDetailsElement>(null);
  const side = useRef<HTMLElement>(null);

  useEffect(() => {
    const parts = groups.flatMap((g) => g.links.map((l) => document.getElementById(l.id))).filter((p): p is HTMLElement => !!p);
    let frame = 0;
    const look = () => {
      frame = 0;
      const passed = parts.filter((p) => p.getBoundingClientRect().top < 200);
      setNow((passed[passed.length - 1] ?? parts[0]).id);
    };
    const onScroll = () => (frame ||= requestAnimationFrame(look));
    const outside = (e: Event) => {
      if (menu.current?.open && (e instanceof KeyboardEvent ? e.key === "Escape" : !menu.current.contains(e.target as Node))) menu.current.open = false;
    };
    look();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", outside);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", outside);
    };
  }, [groups]);

  // The side list can be taller than the screen, so it follows the reader
  useEffect(() => {
    const box = side.current;
    const on = box?.querySelector<HTMLElement>("[aria-current]");
    if (!box || !on) return;
    const gap = on.getBoundingClientRect().top - box.getBoundingClientRect().top;
    if (gap < 40 || gap > box.clientHeight - 80) box.scrollTop += gap - box.clientHeight / 2;
  }, [now]);

  const list = (row: string) =>
    groups.map((g) => (
      <div key={g.title}>
        <p className="px-3 text-sm font-semibold text-pf-ink">{g.title}</p>
        <ul className="mt-1">
          {g.links.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                aria-current={now === l.id ? "location" : undefined}
                onClick={() => menu.current && (menu.current.open = false)}
                className={`flex items-center rounded-lg px-3 text-[15px] transition-colors ${row} ${RING} ${now === l.id ? "bg-pf-tint font-medium text-primary" : "text-pf-muted hover:text-pf-ink"}`}
              >
                {l.title}
              </a>
            </li>
          ))}
        </ul>
      </div>
    ));

  return (
    <>
      <details ref={menu} className="group sticky top-[84px] z-40 -mx-1 lg:hidden">
        <summary className={`flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 rounded-2xl border border-pf-line bg-white px-4 font-medium text-pf-ink shadow-[0_6px_20px_rgba(12,52,66,0.1)] [&::-webkit-details-marker]:hidden ${RING}`}>
          <span className="min-w-0 truncate">
            <span className="sr-only">Parts of this page. Now reading: </span>
            {groups.flatMap((g) => g.links).find((l) => l.id === now)?.title}
          </span>
          <ChevronDown size={20} aria-hidden="true" className="shrink-0 transition-transform duration-200 group-open:rotate-180" />
        </summary>
        <nav aria-label="Parts of this page" className="absolute inset-x-0 top-full mt-2 grid max-h-[calc(100dvh-172px)] gap-5 overflow-y-auto rounded-2xl bg-white p-3 pt-5 shadow-[0_18px_40px_rgba(12,52,66,0.2)] sm:grid-cols-2">
          {list("min-h-[44px]")}
        </nav>
      </details>
      <nav ref={side} aria-label="Parts of this page" className="sticky -ml-3 top-28 hidden max-h-[calc(100vh-8rem)] flex-col gap-6 self-start overflow-y-auto pb-4 lg:flex">
        {list("min-h-[36px]")}
      </nav>
    </>
  );
};

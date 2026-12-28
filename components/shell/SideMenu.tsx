"use client";

import { NewBadge } from "@/components/NewBadge";
import logo from "@/images/planetf-.png";
import clsx from "clsx";
import { ChevronDown, ChevronLeft, LogOut } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { isOpen, MENU_GROUPS, MenuItem } from "./menu";
import { useShown } from "./useShown";
import { useLogout } from "./useLogout";

const item = "group relative flex h-11 w-full items-center gap-3 rounded-xl text-left text-[14.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";
const quiet = "text-[#42565D] hover:bg-pf-soft";

/** The name beside an icon when the menu is folded. */
const Tip = ({ children }: { children: string }) => (
  <span className="pointer-events-none absolute left-full top-1.5 z-50 ml-2 hidden whitespace-nowrap rounded-lg bg-pf-ink px-2.5 py-1.5 text-[13px] font-semibold leading-[18px] text-white group-hover:block group-focus-visible:block">
    {children}
  </span>
);

type Props = { pathname: string; folded: boolean; onFold: (folded: boolean) => void };

/** The menu on the left, on computers. It folds down to its icons. */
export const SideMenu = ({ pathname, folded, onFold }: Props) => {
  const logout = useLogout();
  const isShown = useShown();
  const current = MENU_GROUPS.flatMap((g) => g.items).find((i) => i.sub && isOpen(i, pathname))?.title ?? "";
  const [open, setOpen] = useState(current);
  useEffect(() => setOpen(current), [current, pathname]);

  const pad = folded ? "justify-center px-0" : "px-3";

  const link = (m: MenuItem) => {
    const on = isOpen(m, pathname);
    return (
      <Link key={m.title} href={m.url} aria-label={folded ? m.title : undefined} aria-current={on ? "page" : undefined} className={clsx(item, pad, on ? "bg-primary font-semibold text-white" : quiet)}>
        <m.icon size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
        {folded ? (
          <Tip>{m.title}</Tip>
        ) : (
          <>
            <span className="flex-1 whitespace-nowrap">{m.title}</span>
            {m.isNew && <NewBadge />}
          </>
        )}
      </Link>
    );
  };

  const group = (m: MenuItem) => {
    const on = isOpen(m, pathname);
    const shown = open === m.title && !folded;
    return (
      <div key={m.title}>
        <button
          type="button"
          aria-expanded={shown}
          aria-label={folded ? `${m.title}, open the menu` : undefined}
          onClick={() => {
            if (folded) onFold(false);
            setOpen(shown ? "" : m.title);
          }}
          className={clsx(item, pad, on ? (folded ? "bg-primary text-white" : "bg-pf-soft font-semibold text-pf-ink") : quiet)}
        >
          <m.icon size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
          {folded ? (
            <Tip>{m.title}</Tip>
          ) : (
            <>
              <span className="flex-1 whitespace-nowrap">{m.title}</span>
              <ChevronDown size={17} aria-hidden="true" className={clsx("transition-transform", shown && "rotate-180")} />
            </>
          )}
        </button>
        {shown && (
          <div className="mb-1.5 ml-[22px] mt-1 flex flex-col border-l border-pf-field pl-2.5">
            {m.sub!.map((s) => {
              const here = pathname === s.url;
              return (
                <Link
                  key={s.url}
                  href={s.url}
                  aria-current={here ? "page" : undefined}
                  className={clsx(
                    "flex min-h-[40px] items-center rounded-[10px] px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    here ? "bg-[#EAF1F3] font-semibold text-primary" : quiet
                  )}
                >
                  {s.title}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <aside aria-label="Main menu" className={clsx("sticky top-0 z-40 hidden h-dvh shrink-0 border-r border-pf-line bg-white lg:block", folded ? "w-20" : "w-[264px]")}>
      <button
        type="button"
        onClick={() => onFold(!folded)}
        aria-label={folded ? "Open the menu" : "Fold the menu"}
        className="absolute -right-[22px] top-[22px] z-10 grid h-11 w-11 place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <span className="grid h-[30px] w-[30px] place-items-center rounded-full border border-pf-line bg-white hover:bg-pf-soft">
          <ChevronLeft size={16} aria-hidden="true" className={clsx(folded && "rotate-180")} />
        </span>
      </button>
      {/* Folded, the names pop out to the side, so this must not cut them off. It is short enough not to scroll. */}
      <div className={clsx("flex h-full flex-col px-3.5 py-5", folded ? "gap-2 [@media(max-height:760px)]:gap-0 [@media(max-height:760px)]:py-2" : "gap-4 overflow-y-auto [scrollbar-width:thin]")}>
        <Link href="/user" className={clsx("flex h-12 shrink-0 items-center gap-2.5 text-base font-bold text-primary", folded ? "justify-center" : "px-2")}>
          <Image src={logo} alt={folded ? "PlanetF home" : ""} priority width={38} height={38} className="rounded-full" />
          {!folded && "PLANETF"}
        </Link>
        {MENU_GROUPS.map((g) => (
          <nav key={g.title} aria-label={g.title} className="flex flex-col gap-0.5">
            {!folded && <h2 className="mb-1 ml-3 text-[13px] font-medium leading-[18px] text-pf-muted">{g.title}</h2>}
            {g.items.filter(isShown).map((m) => (m.sub ? group(m) : link(m)))}
            {g.title === "Your account" && (
              <button type="button" onClick={logout} aria-label={folded ? "Log out" : undefined} className={clsx(item, pad, quiet)}>
                <LogOut size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
                {folded ? <Tip>Log out</Tip> : "Log out"}
              </button>
            )}
          </nav>
        ))}
      </div>
    </aside>
  );
};

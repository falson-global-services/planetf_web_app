"use client";

import { NewBadge } from "@/components/NewBadge";
import { ButtonLink } from "@/components/calm/ui";
import { billsFont } from "@/components/bills/font";
import { NotificationsDialog, useUnread } from "@/components/notifications/Notification";
import { useUser } from "@/hooks/auth/useUser";
import logo from "@/images/planetf-.png";
import clsx from "clsx";
import { ArrowLeft, Bell, FileText, Gift, Home, LucideIcon, Menu, MessageCircle, Receipt, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useState } from "react";
import { Avatar } from "./Avatar";
import { FindPage } from "./FindPage";
import { backFrom, isHome, titleOf } from "./menu";
import { PhoneMenu } from "./PhoneMenu";
import { SideMenu } from "./SideMenu";
import { SupportDialog } from "./Support";

const FOLDED_KEY = "planetf_menu_folded";
const round =
  "relative h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-pf-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:border lg:border-pf-line lg:bg-white";
const tab = "relative flex h-[52px] flex-col items-center justify-center gap-[3px] rounded-xl text-xs leading-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";
const gutter = "mx-auto w-full max-w-[1240px] px-4 max-[359px]:px-3 lg:px-7 xl:px-9";

const firstName = (name = "") => {
  const first = name.trim().split(/\s+/)[0] ?? "";
  return first === first.toUpperCase() ? first.slice(0, 1) + first.slice(1).toLowerCase() : first;
};

/** Everything around a page: the side menu on a computer, the tabs on a phone, and the bar at the top. */
export const AppShell = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const { data: user } = useUser();
  const { unread, markRead } = useUnread();
  const [open, setOpen] = useState<"menu" | "chat" | "notifications" | "find" | null>(null);
  const [folded, setFolded] = useState(() => typeof window !== "undefined" && localStorage.getItem(FOLDED_KEY) === "1");
  const fold = (next: boolean) => {
    localStorage.setItem(FOLDED_KEY, next ? "1" : "0");
    setFolded(next);
  };
  const close = () => setOpen(null);

  const home = isHome(pathname);
  const history = pathname.startsWith("/user/transactions");
  const name = user?.user?.full_name || user?.user?.user_name;
  const title = home ? (name ? `Hello, ${firstName(name)}` : "Hello") : titleOf(pathname);

  const tabs: { title: string; url?: string; icon: LucideIcon; onClick?: () => void; on: boolean; isNew?: boolean }[] = [
    { title: "Home", url: "/user", icon: Home, on: home },
    { title: "Vouchers", url: "/user/gift-vouchers", icon: Gift, on: pathname === "/user/gift-vouchers", isNew: true },
    { title: "History", url: "/user/transactions", icon: Receipt, on: pathname.startsWith("/user/transactions") },
    { title: "Chat", icon: MessageCircle, onClick: () => setOpen("chat"), on: open === "chat" },
    { title: "Menu", icon: Menu, onClick: () => setOpen("menu"), on: open === "menu" },
  ];

  return (
    <div data-festive-root className={`${billsFont.className} relative isolate flex min-h-dvh bg-pf-canvas text-[15px] leading-[22px] text-pf-ink`}>
      <SideMenu pathname={pathname} folded={folded} onFold={fold} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className={`${gutter} flex min-h-[60px] items-center gap-2 pb-1.5 pt-2.5 lg:min-h-[84px] lg:gap-2.5 lg:py-0`}>
          {home ? (
            <Image src={logo} alt="PlanetF" priority width={36} height={36} className="rounded-full lg:hidden" />
          ) : (
            <Link href={backFrom(pathname)} aria-label="Back" className={`${round} -ml-2.5 grid lg:hidden`}>
              <ArrowLeft size={21} aria-hidden="true" />
            </Link>
          )}
          <h1 className={clsx("min-w-0 flex-1 truncate font-semibold lg:text-[26px] lg:leading-[34px]", home ? "text-2xl leading-8" : "text-[19px] leading-[26px]")}>{title}</h1>
          {history && (
            <>
              <Link
                href="/user/account-statement"
                aria-label="Download statement"
                className="-mr-1.5 flex min-h-[44px] min-w-[60px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 text-[11px] font-semibold leading-[14px] text-primary hover:bg-pf-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:hidden"
              >
                <FileText size={20} aria-hidden="true" />
                Statement
              </Link>
              <ButtonLink href="/user/account-statement" look="line" size="sm" aria-label="Download statement" className="hidden shrink-0 sm:inline-flex">
                <FileText size={17} aria-hidden="true" />
                <span className="xl:hidden">Statement</span>
                <span className="hidden xl:inline">Download statement</span>
              </ButtonLink>
            </>
          )}
          <button type="button" onClick={() => setOpen("find")} aria-label="Find a page" className={`${round} hidden lg:grid`}>
            <Search size={19} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => setOpen("chat")} aria-label="Chat with us" className={`${round} hidden lg:grid`}>
            <MessageCircle size={19} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              setOpen("notifications");
              markRead();
            }}
            aria-label={unread ? `Notifications, ${unread} new` : "Notifications"}
            className={clsx(round, home ? "grid" : "hidden lg:grid")}
          >
            <Bell size={20} aria-hidden="true" />
            {!!unread && <span className="absolute right-[10px] top-[9px] h-3 w-3 rounded-full border-2 border-white bg-[#C4320A]" />}
          </button>
          <Link
            href="/user/profile"
            aria-label={`${name ?? "Your account"}, open your profile`}
            className={clsx("rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary", !home && "hidden lg:block")}
          >
            <Avatar name={name} />
          </Link>
        </header>

        {/* Room at the bottom for the phone tabs */}
        <div className={`${gutter} flex-1 pb-28 pt-1.5 lg:pb-12 lg:pt-0`}>{children}</div>
      </div>

      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-pf-line bg-white px-1 pb-[max(8px,env(safe-area-inset-bottom))] pt-1.5 lg:hidden">
        <div className="mx-auto grid max-w-xl grid-cols-5">
          {tabs.map(({ title: label, url, icon: Icon, onClick, on, isNew }) => {
            const look = clsx(tab, on ? "font-semibold text-primary" : "font-medium text-pf-muted");
            const inner = (
              <>
                <Icon size={22} strokeWidth={on ? 2.3 : 1.9} aria-hidden="true" />
                {isNew && <NewBadge className="absolute -top-[3px] left-[calc(50%+5px)] border-2 border-white !bg-primary !text-white" />}
                {label}
              </>
            );
            return url ? (
              <Link key={label} href={url} aria-current={on ? "page" : undefined} className={look}>
                {inner}
              </Link>
            ) : (
              <button key={label} type="button" onClick={onClick} aria-haspopup="dialog" className={look}>
                {inner}
              </button>
            );
          })}
        </div>
      </nav>

      <PhoneMenu open={open === "menu"} onClose={close} />
      <SupportDialog open={open === "chat"} onClose={close} />
      <FindPage open={open === "find"} onClose={close} />
      <NotificationsDialog open={open === "notifications"} onClose={close} />
    </div>
  );
};

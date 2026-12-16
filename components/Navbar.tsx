"use client";

import { billsFont } from "@/components/bills/font";
import { Dialog } from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUser } from "@/hooks/auth/useUser";
import { useNotififcations } from "@/hooks/queries/useNotifications";
import logo from "@/images/planetf-.png";
import { Bell, ChevronDown, Home, LogOut, Menu, MessageCircle, Receipt, Wallet } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useState } from "react";
import Notification from "./notifications/Notification";
import { ACCOUNT_LINKS, isOpen, TOP_LINKS } from "./shell/menu";
import { PhoneMenu } from "./shell/PhoneMenu";
import { SupportDialog } from "./shell/Support";
import { useLogout } from "./shell/useLogout";

const topLink = "flex h-11 items-center gap-1 whitespace-nowrap rounded-lg px-[9px] text-sm hover:bg-pf-canvas";
const dropdown = `${billsFont.className} w-56 rounded-xl border-pf-line p-2 text-pf-ink`;
const dropdownItem = "min-h-[40px] cursor-pointer rounded-lg px-3 text-sm focus:bg-pf-canvas focus:text-pf-ink";
const tab = "flex h-12 flex-col items-center justify-center gap-0.5 text-xs";

const initials = (name?: string) =>
  (name ?? "").trim().split(/\s+/).slice(0, 2).map((n) => n[0]).join("").toUpperCase() || "P";

const Avatar = ({ name }: { name?: string }) => (
  <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-white">
    {initials(name)}
  </span>
);

/** The top bar, and on phones the tabs at the bottom. */
const Navbar = () => {
  const pathname = usePathname();
  const logout = useLogout();
  const { data: user } = useUser();
  const { data: notifications } = useNotififcations();
  const [open, setOpen] = useState<"menu" | "chat" | "notifications" | null>(null);
  const close = () => setOpen(null);

  const name = user?.user?.full_name || user?.user?.user_name;
  const hasNotifications = Array.isArray(notifications) && notifications.length > 0;

  const bell = (
    <button
      type="button"
      onClick={() => setOpen("notifications")}
      aria-label={hasNotifications ? "Notifications, you have some" : "Notifications"}
      className="relative grid h-11 w-11 place-items-center rounded-full hover:bg-pf-line"
    >
      <Bell size={22} aria-hidden="true" />
      {hasNotifications && <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full border-2 border-white bg-red-600" />}
    </button>
  );

  const tabColour = (on: boolean) => (on ? "font-semibold text-primary" : "font-medium text-pf-muted");

  return (
    <>
      {/* Computer */}
      <header className="sticky top-0 z-40 hidden border-b border-pf-line bg-white xl:block">
        <div className="mx-auto flex h-[72px] max-w-[1240px] items-center gap-1 px-6">
          <Link href="/user" className="mr-2 flex items-center gap-2.5 text-lg font-semibold">
            <Image src={logo} alt="" priority width={38} height={38} className="rounded-full" />
            PlanetF
          </Link>
          <nav aria-label="Main" className="flex flex-1">
            {TOP_LINKS.map((item) => {
              const look = `${topLink} ${isOpen(item, pathname) ? "font-semibold text-primary" : "font-medium"}`;
              return item.sub ? (
                <DropdownMenu key={item.title} modal={false}>
                  <DropdownMenuTrigger className={look}>
                    {item.title}
                    <ChevronDown size={16} aria-hidden="true" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className={dropdown}>
                    {item.sub.map((s) => (
                      <DropdownMenuItem key={s.url} asChild className={dropdownItem}>
                        <Link href={s.url}>{s.title}</Link>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link key={item.title} href={item.url} aria-current={pathname === item.url ? "page" : undefined} className={look}>
                  {item.title}
                </Link>
              );
            })}
          </nav>
          <button
            type="button"
            onClick={() => setOpen("chat")}
            className="flex h-11 items-center gap-2 rounded-xl border border-[#C6D3D7] px-3.5 text-sm font-semibold hover:bg-pf-canvas"
          >
            <MessageCircle size={18} aria-hidden="true" />
            Chat
          </button>
          {bell}
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger aria-label="Your account" className="rounded-full">
              <Avatar name={name} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className={dropdown}>
              <DropdownMenuLabel className="px-3">
                <span className="block truncate font-semibold">{name ?? "Your account"}</span>
                <span className="block truncate text-xs font-normal capitalize text-pf-muted">{user?.user?.status}</span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {ACCOUNT_LINKS.map((item) => (
                <DropdownMenuItem key={item.url} asChild className={dropdownItem}>
                  <Link href={item.url}>{item.title}</Link>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={logout} className={`${dropdownItem} gap-2 text-red-700 focus:text-red-700`}>
                <LogOut size={16} aria-hidden="true" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Phone and tablet */}
      <header className="flex items-center gap-2 px-4 pb-2 pt-3 xl:hidden">
        <Link href="/user/profile" className="flex min-h-[44px] min-w-0 flex-1 items-center gap-2.5">
          <Avatar name={name} />
          <span className="min-w-0">
            <span className="block truncate font-semibold leading-5">{name ?? "Your account"}</span>
            <span className="block truncate text-[13px] capitalize leading-[18px] text-pf-muted">{user?.user?.status}</span>
          </span>
        </Link>
        {bell}
        <Link href="/user" aria-label="PlanetF home" className="grid h-11 w-11 place-items-center">
          <Image src={logo} alt="" priority width={36} height={36} className="rounded-full bg-white" />
        </Link>
      </header>
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-pf-line bg-white px-1 pb-[max(8px,env(safe-area-inset-bottom))] pt-1.5 xl:hidden"
      >
        <div className="mx-auto grid max-w-xl grid-cols-5">
          {[
            { title: "Home", url: "/user", icon: Home },
            { title: "Wallets", url: "/user/fundwallet", icon: Wallet },
            { title: "History", url: "/user/transactions", icon: Receipt },
          ].map(({ title, url, icon: Icon }) => (
            <Link key={title} href={url} aria-current={pathname === url ? "page" : undefined} className={`${tab} ${tabColour(pathname === url)}`}>
              <Icon size={22} aria-hidden="true" />
              {title}
            </Link>
          ))}
          <button type="button" onClick={() => setOpen("chat")} className={`${tab} ${tabColour(false)}`}>
            <MessageCircle size={22} aria-hidden="true" />
            Chat
          </button>
          <button type="button" onClick={() => setOpen("menu")} aria-haspopup="dialog" className={`${tab} ${tabColour(open === "menu")}`}>
            <Menu size={22} aria-hidden="true" />
            Menu
          </button>
        </div>
      </nav>

      <PhoneMenu open={open === "menu"} onClose={close} />
      <SupportDialog open={open === "chat"} onClose={close} />
      <Dialog open={open === "notifications"} onOpenChange={(next) => !next && close()}>
        <Notification openModal={open === "notifications"} />
      </Dialog>
    </>
  );
};

export default Navbar;

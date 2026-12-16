"use client";

import { NewBadge } from "@/components/NewBadge";
import { billsFont } from "@/components/bills/font";
import { PLAY_STORE_URL } from "@/utils/constants";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronRight, Home, LogOut, Smartphone, X } from "lucide-react";
import Link from "next/link";
import { MENU_GROUPS } from "./menu";
import { useLogout } from "./useLogout";

const row = "flex min-h-[52px] w-full items-center gap-3 text-left font-medium";

export const PhoneMenu = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const logout = useLogout();
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          className={`${billsFont.className} fixed inset-0 z-[999] overflow-y-auto bg-pf-canvas text-[15px] text-pf-ink outline-none motion-safe:animate-in motion-safe:fade-in motion-safe:duration-150`}
        >
          <div className="mx-auto max-w-2xl px-4 pb-10">
            <div className="flex items-center justify-between py-3">
              <Dialog.Title className="text-2xl font-semibold">Menu</Dialog.Title>
              <Dialog.Close aria-label="Close menu" className="-mr-2 grid h-11 w-11 place-items-center rounded-full hover:bg-pf-line">
                <X size={22} aria-hidden="true" />
              </Dialog.Close>
            </div>

            <nav aria-label="All pages" className="flex flex-col gap-4">
              <Link href="/user" onClick={onClose} className={`${row} rounded-2xl bg-white px-4`}>
                <Home size={20} className="text-primary" aria-hidden="true" />
                Dashboard
              </Link>

              {MENU_GROUPS.map((group) => (
                <section key={group.title}>
                  <h2 className="mb-2 ml-1 text-sm font-semibold text-pf-muted">{group.title}</h2>
                  <div className="divide-y divide-pf-line rounded-2xl bg-white px-4">
                    {group.items.map(({ title, url, icon: Icon, isNew, sub }) =>
                      sub ? (
                        <div key={title} className="py-3.5">
                          <p className="mb-2.5 flex items-center gap-3 font-semibold">
                            <Icon size={20} className="text-primary" aria-hidden="true" />
                            {title}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {sub.map((s) => (
                              <Link key={s.url} href={s.url} onClick={onClose} className="flex h-11 items-center rounded-xl bg-pf-canvas px-3.5 text-sm font-medium hover:bg-pf-line">
                                {s.title}
                              </Link>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <Link key={title} href={url} onClick={onClose} className={row}>
                          <Icon size={20} className="text-primary" aria-hidden="true" />
                          <span className="flex-1">{title}</span>
                          {isNew && <NewBadge />}
                          <ChevronRight size={17} className="text-pf-muted" aria-hidden="true" />
                        </Link>
                      )
                    )}
                  </div>
                </section>
              ))}

              <div className="divide-y divide-pf-line rounded-2xl bg-white px-4">
                <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className={row}>
                  <Smartphone size={20} className="text-primary" aria-hidden="true" />
                  Get the Android app
                </a>
                <button type="button" onClick={logout} className={`${row} text-red-700`}>
                  <LogOut size={20} aria-hidden="true" />
                  Log out
                </button>
              </div>
            </nav>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

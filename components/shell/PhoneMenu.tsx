"use client";

import { billsFont } from "@/components/bills/font";
import { Card, Chevron, IconTile, NewAndChevron, Row, Rows } from "@/components/calm/ui";
import { StoreBadges } from "@/components/dashboard/AppDownloadBanner";
import { useUser } from "@/hooks/auth/useUser";
import * as Dialog from "@radix-ui/react-dialog";
import clsx from "clsx";
import { ChevronDown, LogOut, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Avatar } from "./Avatar";
import { MENU_GROUPS } from "./menu";
import { useShown } from "./useShown";
import { useLogout } from "./useLogout";

export const PhoneMenu = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const logout = useLogout();
  const { data: user } = useUser();
  const isShown = useShown();
  const [shown, setShown] = useState("");
  const name = user?.user?.full_name || user?.user?.user_name;

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          className={`${billsFont.className} fixed inset-0 z-[60] overflow-y-auto bg-pf-canvas text-[15px] leading-[22px] text-pf-ink outline-none motion-safe:animate-in motion-safe:fade-in motion-safe:duration-150`}
        >
          <div className="mx-auto max-w-2xl px-4 pb-10 max-[359px]:px-3">
            <div className="flex items-center justify-between pb-2 pt-3">
              <Dialog.Title className="text-2xl font-semibold">Menu</Dialog.Title>
              <Dialog.Close aria-label="Close menu" className="grid h-11 w-11 place-items-center rounded-full bg-pf-soft">
                <X size={20} aria-hidden="true" />
              </Dialog.Close>
            </div>

            <nav aria-label="All pages" className="flex flex-col gap-3.5">
              <Card flush>
                <Row
                  href="/user/profile"
                  onClick={onClose}
                  lead={<Avatar name={name} size={48} />}
                  title={name ?? "Your account"}
                  sub={<span className="first-letter:uppercase">{user?.user?.status ? `${user.user.status} account` : "See your profile"}</span>}
                  end={<Chevron />}
                />
              </Card>

              {MENU_GROUPS.map((group) => (
                <section key={group.title}>
                  <h2 className="mb-1.5 ml-1 text-[13px] font-medium text-pf-muted">{group.title === "Menu" ? "Money and records" : group.title}</h2>
                  <Card flush>
                    <Rows>
                      {group.items
                        .filter((i) => i.url !== "/user" && isShown(i))
                        .map(({ title, url, icon, isNew, sub }) =>
                          sub ? (
                            <div key={title}>
                              <button type="button" aria-expanded={shown === title} onClick={() => setShown(shown === title ? "" : title)} className="flex min-h-[64px] w-full items-center gap-3 py-3 text-left font-medium">
                                <IconTile icon={icon} />
                                <span className="flex-1">{title}</span>
                                <ChevronDown size={18} className={clsx("text-pf-muted transition-transform", shown === title && "rotate-180")} aria-hidden="true" />
                              </button>
                              {shown === title && (
                                <div className="mb-3 ml-[21px] flex flex-col border-l border-pf-field pl-[21px]">
                                  {sub.map((s) => (
                                    <Link key={s.url} href={s.url} onClick={onClose} className="flex min-h-[46px] items-center rounded-xl px-3 font-medium hover:bg-pf-soft">
                                      {s.title}
                                    </Link>
                                  ))}
                                </div>
                              )}
                            </div>
                          ) : (
                            <Row key={title} href={url} onClick={onClose} lead={<IconTile icon={icon} />} title={title} end={isNew ? <NewAndChevron /> : <Chevron />} />
                          )
                        )}
                      {group.title === "Your account" && <Row onClick={logout} lead={<IconTile icon={LogOut} />} title="Log out" />}
                    </Rows>
                  </Card>
                </section>
              ))}

              <Card>
                <h2 className="mb-3 font-semibold">Get the PlanetF app</h2>
                <StoreBadges />
              </Card>
            </nav>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

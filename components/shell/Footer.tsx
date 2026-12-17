"use client";

import { NewBadge } from "@/components/NewBadge";
import { PLAY_STORE_URL } from "@/utils/constants";
import Link from "next/link";
import { MENU_GROUPS, MenuItem } from "./menu";

const link = "flex min-h-[32px] items-center gap-2 text-sm text-pf-muted hover:text-pf-ink";

/** Every page in one place. Phones have the Menu tab instead. */
export const Footer = () => (
  <footer className="hidden border-t border-pf-line bg-white xl:block">
    <nav aria-label="All pages" className="mx-auto grid max-w-[1240px] grid-cols-5 gap-6 px-6 pb-10 pt-8">
      {MENU_GROUPS.map((group) => (
        <div key={group.title}>
          <h2 className="mb-2 font-semibold">{group.title}</h2>
          {group.items
            .flatMap((item) => (item.sub ?? [item]) as Pick<MenuItem, "title" | "url" | "isNew">[])
            .map((item) => (
              <Link key={item.url} href={item.url} className={link}>
                {item.title}
                {item.isNew && <NewBadge />}
              </Link>
            ))}
          {group.title === "Your account" && (
            <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className={link}>
              Get the Android app
            </a>
          )}
        </div>
      ))}
    </nav>
  </footer>
);

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

/**
 * Links between the data-related pages. Each page keeps its own URL, so
 * existing bookmarks and the cgwallet -> cgBundles flow are unaffected.
 */
const TABS = [
  { label: "Buy Data", href: "/user/buy-data", match: ["/user/buy-data"] },
  {
    label: "CG Wallet",
    href: "/user/cgwallet",
    match: ["/user/cgwallet", "/user/cgBundles"],
  },
  { label: "CG Transfer", href: "/user/cgtransfer", match: ["/user/cgtransfer"] },
];

export const DataTabs = () => {
  const pathname = usePathname();

  return (
    <nav aria-label="Data" className="mb-6 flex gap-2 overflow-x-auto border-b border-gray-200">
      {TABS.map((tab) => {
        const active = tab.match.some((path) => pathname?.startsWith(path));
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={clsx(
              "whitespace-nowrap px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors",
              active
                ? "border-[#164e63] text-[#164e63]"
                : "border-transparent text-gray-500 hover:text-gray-800",
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
};

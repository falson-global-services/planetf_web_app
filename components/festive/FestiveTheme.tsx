"use client";

import { BASE_URL } from "@/utils/baseUrl";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * The seasonal theme staff switch on in the PlanetF admin (Festive Themes): a banner at the top and snow, lights,
 * confetti... drawn behind the page by /festive/festive.js. The effects only show inside a wrapper marked
 * data-festive-root (the landing page and the signed-in app); never on payment or PIN pages; never take taps.
 */
type Theme = { name: string; version: string; banner: { text: string | null; link: string | null } };
type Festive = {
  mount: (theme: Theme, opts: { container: Element; fixed: boolean; top: number }) => { destroy(): void };
  banner: (theme: Theme, opts: { linkText: string }) => HTMLElement | null;
  bannerHidden: (theme: Theme) => boolean;
};

const NO_EFFECTS = /\/(fundwallet|pay|checkout|pin|buy-airtimepin)(\/|$)/;

let loading: Promise<Festive | null> | null = null;
const loadScript = () =>
  (loading ??= new Promise((resolve) => {
    const w = window as unknown as { PlanetFFestive?: Festive };
    if (w.PlanetFFestive) return resolve(w.PlanetFFestive);
    const s = document.createElement("script");
    s.src = "/festive/festive.js?v=1";
    s.async = true;
    s.onload = () => resolve(w.PlanetFFestive ?? null);
    s.onerror = () => resolve(null);
    document.head.appendChild(s);
  }));

export function FestiveTheme() {
  const pathname = usePathname();
  const slot = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<Theme | null>(null);
  const [lib, setLib] = useState<Festive | null>(null);

  // Ask the backend once per visit which theme is on (cached there for a minute). Never blocks the page.
  useEffect(() => {
    let cancelled = false;
    fetch(`${BASE_URL}/festive-theme?platform=web`)
      .then((r) => (r.ok ? r.json() : null))
      .then(async (data) => {
        if (cancelled || !data?.theme) return;
        const festive = await loadScript();
        if (cancelled || !festive) return;
        setLib(festive);
        setTheme(data.theme);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Banner: shown until the customer closes it (remembered per theme version).
  useEffect(() => {
    const el = slot.current;
    if (!el || !lib || !theme || lib.bannerHidden(theme)) return;
    const banner = lib.banner(theme, { linkText: "See deals" });
    if (banner) el.appendChild(banner);
    return () => {
      el.textContent = "";
    };
  }, [lib, theme]);

  // Effects: behind the content of the page wrapper, redrawn when the page changes.
  useEffect(() => {
    if (!lib || !theme || NO_EFFECTS.test(pathname)) return;
    let fx: { destroy(): void } | undefined;
    const frame = requestAnimationFrame(() => {
      const root = document.querySelector("[data-festive-root]");
      // Start below the banner so snow, lights and confetti never cover its text or close button.
      const top = slot.current?.offsetHeight ?? 0;
      if (root) fx = lib.mount(theme, { container: root, fixed: true, top });
    });
    return () => {
      cancelAnimationFrame(frame);
      fx?.destroy();
    };
  }, [lib, theme, pathname]);

  return <div ref={slot} />;
}

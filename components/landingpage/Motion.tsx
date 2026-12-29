"use client";
import React, { useEffect, useRef, useState } from "react";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Brings each part marked data-show to life when it comes into view (the movements are in landing.module.css).
 * Parts are only hidden by this script, so nothing stays invisible without it, or for people who asked for less motion.
 */
export const Motion = () => {
  useEffect(() => {
    if (calm() || !("IntersectionObserver" in window)) return;
    const parts = document.querySelectorAll<HTMLElement>("[data-show]");
    const seen = new IntersectionObserver(
      () =>
        // Also shows the parts a fast scroll or a menu link jumped over
        parts.forEach((p) => {
          if (p.dataset.show !== "wait" || p.getBoundingClientRect().top > window.innerHeight * 0.92) return;
          p.dataset.show = "on";
          seen.unobserve(p);
        }),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    parts.forEach((p) => {
      p.dataset.show = "wait";
      seen.observe(p);
    });

    // On a computer, the phones lean a little towards the mouse
    const scene = document.querySelector<HTMLElement>("[data-lean]");
    const lean = (e: PointerEvent) => {
      scene?.style.setProperty("--mx", (e.clientX / window.innerWidth - 0.5).toFixed(3));
      scene?.style.setProperty("--my", (e.clientY / window.innerHeight - 0.5).toFixed(3));
    };
    const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (mouse) window.addEventListener("pointermove", lean, { passive: true });
    return () => {
      seen.disconnect();
      window.removeEventListener("pointermove", lean);
    };
  }, []);
  return null;
};

/** A number that counts up once, when it is first seen */
export const Count = ({ to }: { to: number }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(to);

  useEffect(() => {
    const el = ref.current;
    if (!el || calm() || !("IntersectionObserver" in window)) return;
    let frame = 0;
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / 1600);
        setN(Math.round((to * (1 - Math.pow(1 - t, 4))) / 10) * 10);
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    });
    seen.observe(el);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [to]);

  return (
    <span ref={ref} className="tabular-nums">
      <span className="sr-only">{to.toLocaleString("en-NG")}</span>
      <span aria-hidden="true">{n.toLocaleString("en-NG")}</span>
    </span>
  );
};

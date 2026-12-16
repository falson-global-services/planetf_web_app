"use client";

import React, { useEffect, useRef } from "react";

/**
 * A short silent animation from public/landing. Shows a small still picture, and downloads the clip only when it is
 * about to be seen. People who asked for less motion or less data keep the still.
 */
export const LoopClip = ({ name }: { name: string }) => {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || !("IntersectionObserver" in window)) return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {}); // not allowed to play: the still stays
        else video.pause();
      },
      { rootMargin: "150px" }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={`/landing/${name}.mp4`}
      poster={`/landing/${name}.webp`}
      preload="none"
      muted
      loop
      playsInline
      aria-hidden="true"
      tabIndex={-1}
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
};

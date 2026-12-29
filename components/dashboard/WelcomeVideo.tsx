"use client";

import { Button, buttonClass } from "@/components/calm/ui";
import { ModalShell } from "@/components/modals/ModalShell";
import { useServiceOff } from "@/hooks/queries/useShop";
import Link from "next/link";
import { useEffect, useState } from "react";

/** Short videos without sound, shown once each after login. One is only shown while its service is open. */
const VIDEOS = [
  {
    service: "esim",
    title: "Travelling abroad?",
    about: "How a travel eSIM works: check your phone, choose a country, scan the code to install it, then turn it on when you land.",
    href: "/user/buy-esim",
    go: "See eSIM plans",
  },
  {
    service: "virtual_number",
    title: "Need a foreign number?",
    about: "How a virtual number works: pick a country and an app, copy your number, then get your code on PlanetF.",
    href: "/user/buy-number",
    go: "Get a number",
  },
] as const;

export type WelcomeVideoItem = (typeof VIDEOS)[number];

const seenKey = (service: string) => `planetf_video_${service}`;

/** The next video this customer has not seen, or nothing. */
export const useNextVideo = () => {
  const isOff = useServiceOff();
  return (): WelcomeVideoItem | null => {
    try {
      return VIDEOS.find((v) => !isOff(v.service) && !localStorage.getItem(seenKey(v.service))) ?? null;
    } catch {
      return null; // no storage: better never than at every login
    }
  };
};

/** Videos use data, so on a slow or data-saving connection nothing loads until they press play. */
const shouldWait = () => {
  const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !!net?.saveData || /2g/.test(net?.effectiveType ?? "") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

export const WelcomeVideo = ({ video, onClose }: { video: WelcomeVideoItem; onClose: () => void }) => {
  const [wait] = useState(shouldWait);
  const [ended, setEnded] = useState(false);
  const file = `/videos/${video.service}`;

  // Once is enough, however they leave it
  useEffect(() => {
    try {
      localStorage.setItem(seenKey(video.service), "1");
    } catch {}
  }, [video.service]);

  return (
    <ModalShell
      centred
      isOpen
      onClose={onClose}
      title={video.title}
      closeOnOverlayClick={false}
      footer={
        <div className="grid w-full grid-cols-[2fr_3fr] gap-2.5">
          <Button look="line" className="!px-2" onClick={onClose}>
            {ended ? "Close" : "Skip"}
          </Button>
          <Link href={video.href} onClick={onClose} className={`${buttonClass()} whitespace-nowrap !px-2`}>
            {video.go}
          </Link>
        </div>
      }
    >
      <video
        // Without this, some phones refuse to start it by themselves
        muted
        playsInline
        controls
        controlsList="nodownload noremoteplayback"
        disablePictureInPicture
        autoPlay={!wait}
        preload={wait ? "none" : "auto"}
        poster={`${file}.jpg`}
        width={720}
        height={1280}
        aria-label={video.about}
        onEnded={() => setEnded(true)}
        onPlay={() => setEnded(false)}
        onError={onClose}
        className="mx-auto block h-[min(62dvh,92dvh-168px,560px)] w-auto max-w-full rounded-2xl bg-[#0B3342]"
        src={`${file}.mp4`}
      />
    </ModalShell>
  );
};

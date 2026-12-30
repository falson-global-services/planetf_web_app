"use client";

import { Button, buttonClass } from "@/components/calm/ui";
import { ModalShell } from "@/components/modals/ModalShell";
import { useToken } from "@/hooks/auth/useToken";
import { type ShopService, useServiceOff } from "@/hooks/queries/useShop";
import { api } from "@/utils/refills";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useState } from "react";

export type WelcomeVideoItem = { key: string; title: string; about: string; video: string; poster: string; link: string; button: string };

/** For a server that has no list of its own yet. One is only shown while its service is open. */
const VIDEOS: (WelcomeVideoItem & { service: ShopService })[] = [
  {
    service: "esim",
    key: "esim",
    video: "/videos/esim.mp4",
    poster: "/videos/esim.jpg",
    title: "Travelling abroad?",
    about: "How a travel eSIM works: check your phone, choose a country, scan the code to install it, then turn it on when you land.",
    link: "/user/buy-esim",
    button: "See eSIM plans",
  },
  {
    service: "virtual_number",
    key: "virtual_number",
    video: "/videos/virtual_number.mp4",
    poster: "/videos/virtual_number.jpg",
    title: "Need a foreign number?",
    about: "How a virtual number works: pick a country and an app, copy your number, then get your code on PlanetF.",
    link: "/user/buy-number",
    button: "Get a number",
  },
];

/** Staff add these on the admin website. Null from a server that does not have them yet. */
export const useWelcomeVideos = () =>
  useQuery<WelcomeVideoItem[] | null>({
    queryKey: ["welcome-videos"],
    queryFn: () => api<WelcomeVideoItem[]>("get", "welcome-videos?platform=web").catch(() => null),
    staleTime: Infinity,
    retry: false,
    enabled: !!useToken().token,
  });

const seenKey = (key: string) => `planetf_video_${key}`;

/** The next video this customer has not seen, or nothing. */
export const useNextVideo = () => {
  const isOff = useServiceOff();
  const { data } = useWelcomeVideos();
  return (): WelcomeVideoItem | null => {
    try {
      return (data ?? VIDEOS.filter((v) => !isOff(v.service))).find((v) => !localStorage.getItem(seenKey(v.key))) ?? null;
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

  // Once is enough, however they leave it
  useEffect(() => {
    try {
      localStorage.setItem(seenKey(video.key), "1");
    } catch {}
  }, [video.key]);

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
          <Link href={video.link} onClick={onClose} className={`${buttonClass()} whitespace-nowrap !px-2`}>
            {video.button}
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
        poster={video.poster}
        width={720}
        height={1280}
        aria-label={video.about}
        onEnded={() => setEnded(true)}
        onPlay={() => setEnded(false)}
        onError={onClose}
        className="mx-auto block h-[min(62dvh,92dvh-168px,560px)] w-auto max-w-full rounded-2xl bg-[#0B3342]"
        src={video.video}
      />
    </ModalShell>
  );
};

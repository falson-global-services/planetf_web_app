"use client";

import { Button, buttonClass, IconTile } from "@/components/calm/ui";
import { EmailDealsNotice } from "@/components/emailDeals/EmailDealsNotice";
import { ModalShell } from "@/components/modals/ModalShell";
import { useShop } from "@/hooks/queries/useShop";
import { UserProfile } from "@/types/auth";
import { BANNER_BASE_URL, WHATSAPP_CHANNEL_URL } from "@/utils/constants";
import { pendingClaim } from "@/utils/giveawayClaim";
import { today } from "@/utils/refills";
import { Megaphone, MessageCircle } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useNextVideo, useWelcomeVideos, WelcomeVideo, WelcomeVideoItem } from "./WelcomeVideo";

const NEWS_KEY = "planetf_news_read";
const OFFER_KEY = "planetf_offer_seen";
export type HomePopup = "news" | "video" | "offer" | "email" | null;

/** One pop-up per visit, so nobody has to close three in a row. */
let shownThisVisit = false;

const nextPopup = (user: UserProfile, video: WelcomeVideoItem | null): HomePopup => {
  const news = user.news?.trim();
  if (news && localStorage.getItem(NEWS_KEY) !== news) return "news";
  if (video) return "video";
  if (localStorage.getItem(OFFER_KEY) !== `${today()} ${user.others?.banner ?? ""}`) return "offer";
  return "email";
};

type Props = { user: UserProfile; quiet: boolean; popup: HomePopup; setPopup: (p: HomePopup) => void };

/** The announcement, a short video about a new service, the offer picture with the WhatsApp channel, and the question about deals by email. */
export const HomePopups = ({ user, quiet, popup, setPopup }: Props) => {
  const [noPicture, setNoPicture] = useState(false);
  const banner = user.others?.banner;
  const { isPending: shopLoading } = useShop(); // it says which services are open
  const { isPending: videosLoading } = useWelcomeVideos();
  const nextVideo = useNextVideo();
  const [video, setVideo] = useState<WelcomeVideoItem | null>(null);

  useEffect(() => {
    // Not over a purchase, and not while they are being taken back to a giveaway
    if (quiet || shopLoading || videosLoading || shownThisVisit || pendingClaim()) return;
    shownThisVisit = true;
    const waiting = nextVideo();
    setVideo(waiting);
    setPopup(nextPopup(user, waiting));
  }, [quiet, shopLoading, videosLoading, nextVideo, user, setPopup]);

  useEffect(() => {
    if (popup === "news") localStorage.setItem(NEWS_KEY, user.news.trim());
    if (popup === "offer") localStorage.setItem(OFFER_KEY, `${today()} ${banner ?? ""}`);
  }, [popup, user.news, banner]);

  const close = () => setPopup(null);

  return (
    <>
      <ModalShell
        centred
        isOpen={popup === "news"}
        onClose={close}
        title="Announcement"
        footer={
          <Button className="w-full" onClick={close}>
            Okay, got it
          </Button>
        }
      >
        <div className="flex gap-3">
          <IconTile icon={Megaphone} className="max-sm:hidden" />
          <p className="min-w-0 whitespace-pre-line break-words text-base leading-7">{user.news?.trim()}</p>
        </div>
      </ModalShell>

      {popup === "video" && video && <WelcomeVideo video={video} onClose={close} />}

      <ModalShell centred isOpen={popup === "offer"} onClose={close} title="Latest offers">
        <div className="flex flex-col gap-3 pb-5 text-center">
          {banner && !noPicture && (
            <Image
              src={`${BANNER_BASE_URL}${banner}`}
              alt="Latest offer from PlanetF"
              width={576}
              height={576}
              className="h-auto max-h-[52dvh] w-full rounded-2xl bg-pf-soft object-contain"
              onError={() => setNoPicture(true)}
            />
          )}
          <p>Stay up to date with our latest offers and updates.</p>
          <a href={WHATSAPP_CHANNEL_URL} target="_blank" rel="noopener noreferrer" onClick={close} className={buttonClass("whatsapp")}>
            <MessageCircle size={19} aria-hidden="true" />
            Join our WhatsApp channel
          </a>
          <Button look="plain" onClick={close}>
            Maybe later
          </Button>
        </div>
      </ModalShell>

      {popup === "email" && <EmailDealsNotice />}
    </>
  );
};

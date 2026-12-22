"use client";

import { Button, Card, money, TextLink } from "@/components/calm/ui";
import { UserProfile } from "@/types/auth";
import { shareText } from "@/utils/share";
import { Share2, UserPlus } from "lucide-react";

/** Refer and earn, on the home page where everyone sees it: the code, one tap to share, and what it has earned. */
export const ReferCard = ({ user }: { user: UserProfile }) => {
  const code = user.user?.user_name;
  if (!code) return null;
  const share = () => shareText(`Join me on PlanetF for airtime, data and bills. My code is ${code}.`, `${window.location.origin}/register?referral=${encodeURIComponent(code)}`);

  return (
    <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-[13px] bg-[#FFF4D6] text-[#8A5A00]">
          <UserPlus size={21} strokeWidth={1.75} />
        </span>
        <div className="min-w-0">
          <h2 className="font-semibold leading-6 lg:text-base">Invite friends and earn</h2>
          <p className="text-[13px] leading-[19px] text-pf-muted">
            They join with your code <b className="font-semibold text-pf-ink">{code}</b> and add money. You get a bonus.
          </p>
          <p className="mt-1 text-[13px] leading-[19px] text-pf-muted">
            You have earned <b className="font-semibold tabular-nums text-pf-ink">{money(user.balances?.bonus)}</b> ·{" "}
            <TextLink href="/user/refer" className="!my-0 !min-h-0">
              See friends
            </TextLink>
          </p>
        </div>
      </div>
      <Button look="gold" onClick={share} className="w-full shrink-0 sm:w-auto">
        <Share2 size={18} aria-hidden="true" /> Share my link
      </Button>
    </Card>
  );
};

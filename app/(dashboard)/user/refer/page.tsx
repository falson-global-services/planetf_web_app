"use client";

import { BigCode, Button, ButtonLink, Card, CardHead, LoadFailed, money, Page, Skeleton, TextLink } from "@/components/calm/ui";
import { Friends } from "@/components/Friends";
import { TRANSFER_URL } from "@/components/shell/menu";
import { useUser } from "@/hooks/auth/useUser";
import { useReferals } from "@/hooks/queries/useReferals";
import { shareText } from "@/utils/share";
import { Share2 } from "lucide-react";

const Refer = () => {
  const { data: user, isPending, refetch } = useUser();
  const { data: friends } = useReferals();
  const code = user?.user?.user_name;

  return (
    <Page className="lg:!grid lg:grid-cols-[minmax(0,1.6fr)_minmax(300px,1fr)] lg:items-start">
      <div className="flex min-w-0 flex-col gap-3.5 lg:gap-5">
        <Card>
          <h2 className="text-[22px] font-semibold leading-8">Invite a friend and earn</h2>
          <p className="mb-4 text-pf-muted">Share your link. They join, add money to their wallet, and you get a bonus.</p>
          {code ? (
            <div className="flex flex-col gap-2.5">
              <BigCode label="Your code" value={code} />
              <Button look="gold" onClick={() => shareText(`Join me on PlanetF for airtime, data and bills. My code is ${code}.`, `${window.location.origin}/register?referral=${encodeURIComponent(code)}`)}>
                <Share2 size={18} aria-hidden="true" /> Share my link
              </Button>
            </div>
          ) : isPending ? (
            <Skeleton className="h-32" />
          ) : (
            <LoadFailed what="Your code" onRetry={() => refetch()} />
          )}
        </Card>
        <Card className="pb-1.5">
          <CardHead title="Friends who joined">{(friends?.length ?? 0) > 5 && <TextLink href="/user/refer/history">See all</TextLink>}</CardHead>
          <Friends limit={5} />
        </Card>
      </div>
      <Card>
        <dl className="grid grid-cols-2 gap-4">
          <div className="min-w-0">
            <dt className="text-sm text-pf-muted">You earned</dt>
            <dd className="text-xl font-bold tabular-nums [overflow-wrap:anywhere]">{user ? money(user.balances?.bonus) : "₦--"}</dd>
          </div>
          <div>
            <dt className="text-sm text-pf-muted">Friends</dt>
            <dd className="text-xl font-bold tabular-nums">{friends?.length ?? "--"}</dd>
          </div>
        </dl>
        <ButtonLink look="line" href={`${TRANSFER_URL}?from=bonus`} className="mt-4 w-full">
          Move to wallet
        </ButtonLink>
      </Card>
    </Page>
  );
};

export default Refer;

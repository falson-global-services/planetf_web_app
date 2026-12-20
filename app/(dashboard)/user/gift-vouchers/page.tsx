"use client";

import { Button, buttonClass, Card, CardHead, Chevron, IconTile, Page, Row, Rows, TextLink } from "@/components/calm/ui";
import { usePeople } from "@/hooks/queries/usePeople";
import { useGiftPage } from "@/hooks/useGiftPage";
import { birthdayText, daysLeft } from "@/utils/birthdays";
import { Gift, ListChecks, Undo2, Users } from "lucide-react";

const GiftVouchers = () => {
  const { data: people } = usePeople();
  const { open, opening } = useGiftPage();
  const soon = people
    ?.filter((p) => (daysLeft(p) ?? 99) <= 30)
    .sort((a, b) => daysLeft(a)! - daysLeft(b)!)
    .slice(0, 3);

  return (
    <Page className="lg:!grid lg:grid-cols-[minmax(0,1.9fr)_minmax(300px,1fr)] lg:items-start">
      <div className="flex min-w-0 flex-col gap-3.5 lg:gap-5">
        <Card>
          <h2 className="text-[22px] font-semibold leading-8">Can&apos;t be there? Send light.</h2>
          <p className="mt-0.5 text-pf-muted">Gift electricity, data, airtime or TV to anyone in Nigeria. They open it with a link, no PlanetF account needed.</p>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <Button look="gold" busy={opening === "send"} disabled={!!opening} onClick={() => open("send")} className="!px-3">
              <Gift size={18} aria-hidden="true" /> Send a gift
            </Button>
            {/* A plain link: /r is the backend's page (see middleware.ts). */}
            <a href="/r" className={buttonClass("line") + " !px-3"}>
              Redeem
            </a>
          </div>
        </Card>
        <Card flush>
          <Rows>
            <Row onClick={() => !opening && open("sent")} lead={<IconTile icon={ListChecks} />} title="Gifts you sent" sub={opening === "sent" ? "Opening your gifts" : "See who has opened theirs"} end={<Chevron />} wrap />
            <Row onClick={() => !opening && open("giveaway")} lead={<IconTile icon={Users} />} title="Giveaway" sub={opening === "giveaway" ? "Opening giveaways" : "One link for many people"} end={<Chevron />} wrap />
            <Row lead={<IconTile icon={Undo2} />} title="Not used? Money back" sub="A gift nobody uses returns to your wallet" wrap />
          </Rows>
        </Card>
      </div>
      <Card className="pb-2">
        <CardHead title="Coming up">
          <TextLink href="/user/my-people">My People</TextLink>
        </CardHead>
        {soon?.length ? (
          <Rows>
            {soon.map((p) => (
              <Row
                key={p.id}
                wrap
                lead={
                  <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-pf-soft font-semibold text-primary">
                    {p.name.trim().charAt(0).toUpperCase()}
                  </span>
                }
                title={p.name}
                sub={birthdayText(p)}
                end={
                  <Button look="plain" size="sm" busy={opening === String(p.id)} disabled={!!opening} onClick={() => open(String(p.id), p.id)} aria-label={`Send ${p.name} a gift`} className="-mr-2 shrink-0 !px-2.5">
                    Send gift
                  </Button>
                }
              />
            ))}
          </Rows>
        ) : (
          <p className="py-3 text-pf-muted">Save birthdays in My People and we&apos;ll remind you before each one.</p>
        )}
      </Card>
    </Page>
  );
};

export default GiftVouchers;

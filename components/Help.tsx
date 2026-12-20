"use client";

import { Card, CardHead, Chevron, IconTile, LoadFailed, Row, Rows, Skeleton } from "@/components/calm/ui";
import { useContacts } from "@/hooks/queries/useContacts";
import { useGetFaq } from "@/hooks/queries/useGetFaq";
import { ChevronDown, ExternalLink, Facebook, Globe, LucideIcon, Mail, MessageCircle, Music2, Phone, Twitter, Instagram } from "lucide-react";

const phone = (value: string) => value.replace(/[^\d+]/g, "");
const whatsapp = (value: string) => (/^https?:/i.test(value) ? value : `https://wa.me/${value.replace(/\D/g, "").replace(/^0(?=\d{10}$)/, "234")}`);

type Way = { title: string; sub?: string; icon: LucideIcon; href: (value: string) => string };
const TALK: Record<string, Way> = {
  support_whatsapp: { title: "WhatsApp", sub: "Chat with us", icon: MessageCircle, href: whatsapp },
  support_email: { title: "Email", sub: "Send us a message", icon: Mail, href: (v) => `mailto:${v}` },
  support_call: { title: "Call", sub: "Speak to someone", icon: Phone, href: (v) => `tel:${phone(v)}` },
};
const FOLLOW: Record<string, Way> = {
  support_whatsapp_channel: { title: "WhatsApp channel", icon: MessageCircle, href: (v) => v },
  support_fb: { title: "Facebook", icon: Facebook, href: (v) => v },
  support_instagram: { title: "Instagram", icon: Instagram, href: (v) => v },
  support_twitter: { title: "X (Twitter)", icon: Twitter, href: (v) => (/^https?:/i.test(v) ? v : "https://x.com/planetf_ng1") },
  support_tiktok: { title: "TikTok", icon: Music2, href: (v) => v },
};

type Link = { id: string | number; title: string; sub?: string; icon: LucideIcon; url: string };

const Contacts = ({ title, ways, others }: { title: string; ways: Record<string, Way>; others?: boolean }) => {
  const { data, isError, refetch } = useContacts();
  const shown = data?.flatMap((c): Link[] => {
    const way = ways[c.name];
    if (way) return [{ title: way.title, sub: way.sub, icon: way.icon, id: c.id, url: way.href(c.value) }];
    // Something the admin added later still gets a line, as long as it is a web address
    const extra = others && !TALK[c.name] && !FOLLOW[c.name] && /^https?:/i.test(c.value);
    return extra ? [{ title: c.name.replace(/^support_/, "").replace(/_/g, " "), icon: Globe, id: c.id, url: c.value }] : [];
  });
  return (
    <Card className="pb-1.5">
      <CardHead title={title} />
      {isError ? (
        <LoadFailed what="This list" onRetry={() => refetch()} />
      ) : !shown ? (
        <Skeleton className="my-3 h-32" />
      ) : (
        <Rows>
          {shown.map((s) => (
            <Row key={s.id} href={s.url} newTab lead={<IconTile icon={s.icon} />} title={<span className="capitalize">{s.title}</span>} sub={s.sub} end={others ? <ExternalLink size={17} className="shrink-0 text-pf-muted" aria-hidden="true" /> : <Chevron />} />
          ))}
        </Rows>
      )}
    </Card>
  );
};

export const TalkToUs = () => <Contacts title="Stuck on a payment?" ways={TALK} />;
export const FollowUs = () => <Contacts title="Follow us" ways={FOLLOW} others />;

export const Questions = () => {
  const { data, isError, refetch } = useGetFaq();
  return (
    <Card className="pb-1.5">
      <CardHead title="Questions people ask" />
      {isError ? (
        <LoadFailed what="The questions" onRetry={() => refetch()} />
      ) : !data ? (
        <Skeleton className="my-3 h-32" />
      ) : (
        <div className="divide-y divide-pf-line">
          {data.map((q) => (
            <details key={q.id} className="group">
              <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 rounded-lg py-3 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary [&::-webkit-details-marker]:hidden">
                <span className="min-w-0 [overflow-wrap:anywhere]">{q.title}</span>
                <ChevronDown size={18} className="shrink-0 text-pf-muted transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="whitespace-pre-line pb-4 text-pf-muted [overflow-wrap:anywhere]">{q.content}</p>
            </details>
          ))}
        </div>
      )}
    </Card>
  );
};

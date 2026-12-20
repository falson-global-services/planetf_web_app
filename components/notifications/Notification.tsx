"use client";

import { Empty, IconTile, LoadFailed, Row, Rows, Skeleton } from "@/components/calm/ui";
import { ModalShell } from "@/components/modals/ModalShell";
import { useNotififcations } from "@/hooks/queries/useNotifications";
import { ArrowDownLeft, Bell, Gift, LucideIcon, Megaphone, RotateCcw } from "lucide-react";
import moment from "moment";
import { useState } from "react";

const SEEN_KEY = "planetf_notifications_seen";
type Item = { id?: string | number; data?: { type?: string; data?: string; created_at?: string }; created_at?: string };

const useItems = () => {
  const { data, isPending, isError, refetch } = useNotififcations();
  return { items: (Array.isArray(data) ? data : []) as Item[], isPending, isError, refetch };
};
const timeOf = (n: Item) => new Date(n.data?.created_at ?? n.created_at ?? 0).getTime() || 0;

/** How many arrived since the customer last opened the list on this device. */
export const useUnread = () => {
  const { items } = useItems();
  const [seen, setSeen] = useState(() => (typeof window === "undefined" ? 0 : Number(localStorage.getItem(SEEN_KEY)) || 0));
  return {
    unread: items.filter((n) => timeOf(n) > seen).length,
    markRead: () => {
      const latest = Math.max(seen, ...items.map(timeOf));
      localStorage.setItem(SEEN_KEY, String(latest));
      setSeen(latest);
    },
  };
};

const iconFor = (type = ""): LucideIcon => {
  if (/revers|refund/i.test(type)) return RotateCcw;
  if (/fund|deposit|credit/i.test(type)) return ArrowDownLeft;
  if (/gift|voucher|bonus/i.test(type)) return Gift;
  if (/announce|news|offer/i.test(type)) return Megaphone;
  return Bell;
};

export const NotificationsDialog = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const { items, isPending, isError, refetch } = useItems();
  return (
    <ModalShell isOpen={open} onClose={onClose} title="Notifications">
      <div className="min-h-[260px] pb-6">
        {isPending ? (
          <div className="flex flex-col gap-3 py-2">
            <Skeleton className="h-14" />
            <Skeleton className="h-14" />
            <Skeleton className="h-14" />
          </div>
        ) : isError ? (
          <LoadFailed what="Your notifications" onRetry={() => refetch()} />
        ) : items.length ? (
          <Rows>
            {items.map((n, i) => (
              <Row
                key={n.id ?? i}
                wrap
                className="!items-start"
                lead={<IconTile icon={iconFor(n.data?.type)} />}
                title={n.data?.type}
                sub={
                  <>
                    <span className="block text-sm text-pf-ink">{n.data?.data}</span>
                    {!!timeOf(n) && moment(timeOf(n)).calendar()}
                  </>
                }
              />
            ))}
          </Rows>
        ) : (
          <Empty icon={Bell} title="Nothing new">
            We&apos;ll tell you here when something happens on your account.
          </Empty>
        )}
      </div>
    </ModalShell>
  );
};

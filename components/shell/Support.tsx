"use client";

import { ModalShell } from "@/components/modals/ModalShell";
import { useGetSupport } from "@/hooks/queries/useGetSupport";
import { Mail, MessageCircle, Phone } from "lucide-react";

/** WhatsApp, email and call. The details come from the admin. */
export const SupportLinks = () => {
  const { data, isPending } = useGetSupport();
  if (isPending) return <p className="text-sm text-pf-muted">Loading…</p>;
  if (!data) return <p className="text-sm text-pf-muted">Our contact details did not load. Please refresh the page.</p>;

  const links = [
    { title: "WhatsApp", icon: MessageCircle, href: `https://wa.me/${data.whatsapp}`, newTab: true },
    { title: "Email", icon: Mail, href: `mailto:${data.email}` },
    { title: "Call", icon: Phone, href: `tel:${data.call}` },
  ];
  return (
    <div className="flex gap-2">
      {links.map(({ title, icon: Icon, href, newTab }) => (
        <a
          key={title}
          href={href}
          {...(newTab && { target: "_blank", rel: "noopener noreferrer" })}
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-[#C6D3D7] px-2 text-sm font-semibold text-pf-ink hover:bg-pf-canvas"
        >
          <Icon size={17} aria-hidden="true" />
          {title}
        </a>
      ))}
    </div>
  );
};

export const SupportDialog = ({ open, onClose }: { open: boolean; onClose: () => void }) => (
  <ModalShell isOpen={open} onClose={onClose} title="Chat with us">
    <p className="mb-4 text-pf-muted">Pick whichever is easiest for you</p>
    <div className="pb-7">
      <SupportLinks />
    </div>
  </ModalShell>
);

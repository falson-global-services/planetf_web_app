"use client";

import { billsFont } from "@/components/bills/font";
import { ButtonLink, LoadFailed, Skeleton } from "@/components/calm/ui";
import { useUser } from "@/hooks/auth/useUser";
import { PRODUCTS } from "@/components/shell/menu";
import { useServiceOff, useShop } from "@/hooks/queries/useShop";
import { UserProfile } from "@/types/auth";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, Clock, ShieldCheck, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useRef } from "react";

type SheetProps = {
  title: string;
  /** which step this is, for the bar under the title */
  step?: number;
  steps?: number;
  onBack?: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
};

/** One step of a service: a title, the content, and the button that stays at the bottom. */
export const Sheet = ({ title, step, steps, onBack, footer, children }: SheetProps) => {
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  // A new step starts at the top, and screen readers hear its title
  useEffect(() => {
    if (first.current) first.current = false;
    else heading.current?.focus();
  }, [title]);

  return (
    <>
      <div className="shrink-0 px-4 pt-2 sm:px-6 sm:pt-5">
        <span aria-hidden="true" className="mx-auto mb-2 block h-1 w-9 rounded-full bg-pf-field sm:hidden" />
        <div className="flex items-center gap-1 pb-3">
          {onBack && (
            <button type="button" onClick={onBack} aria-label="Back" className="-ml-3 grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-pf-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
          )}
          <Dialog.Title ref={heading} tabIndex={-1} className="min-w-0 flex-1 text-xl font-semibold leading-7 outline-none">
            {title}
          </Dialog.Title>
          <Dialog.Close aria-label="Close" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-pf-soft hover:bg-pf-line focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            <X size={20} aria-hidden="true" />
          </Dialog.Close>
        </div>
        {step && steps && steps > 1 && (
          <div role="img" aria-label={`Step ${step} of ${steps}`} className="flex gap-1.5">
            {Array.from({ length: steps }, (_, i) => (
              <span key={i} className={`h-[3px] flex-1 rounded-full ${i < step ? "bg-primary" : "bg-pf-line"}`} />
            ))}
          </div>
        )}
      </div>
      <div key={title} className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-4 pb-5 pt-4 sm:px-6 [&>*]:shrink-0">
        {children}
      </div>
      {footer && <div className="shrink-0 border-t border-pf-line px-4 pb-[max(14px,env(safe-area-inset-bottom))] pt-3.5 sm:px-6 sm:pb-5">{footer}</div>}
    </>
  );
};

/**
 * Some services need an identity check first. "other" = any service but airtime, data, electricity and TV, which the
 * server opens only with a verified BVN. The server checks every purchase too; this just says so before the form.
 * "none" = something the customer already owns, so nothing is asked.
 */
export type Need = "bvn" | "bvn-or-nin" | "other" | "none";

const blockFor = (user: UserProfile, need?: Need) => {
  if (need === "none") return null;
  const me = user.user;
  // Newer servers say exactly when KYC is required (forced, or a balance above the limit) and when a BVN is needed
  if (me?.kyc_required !== undefined) {
    if (me.kyc_required == 1) return { text: me.kyc_reason?.replace(/\s*Go to Settings > KYC\.?\s*$/, "") || "Please verify your identity (KYC) to continue.", url: "/user/kyc", button: "Verify my identity" };
    if (need && me.bvn_needed == 1) return { text: "This service needs a verified BVN. Airtime, data, electricity and TV don't need it.", url: "/user/kyc", button: "Verify my BVN" };
  } else if (user.others?.force_kyc_update === "1") {
    return { text: "The Central Bank of Nigeria (CBN) asks us to confirm your details. Update them to carry on using PlanetF.", url: "/user/kyc", button: "Update my details" };
  }
  if (need === "other") return null;
  const verified = need === "bvn" ? me?.bvn === true : me?.bvn || me?.nin;
  if (need && !verified) return { text: "We need to confirm who you are before you can use this. It takes a few minutes.", url: "/user/kyc", button: "Complete KYC" };
  return null;
};

type Props = {
  title: string;
  need?: Need;
  /** for a pop-up opened from a normal page; services go back to the home page */
  onClose?: () => void;
  children: (user: UserProfile) => React.ReactNode;
};

/** The pop-up a service opens in, over the home page. From the bottom on a phone, in the middle on a computer. */
export const ServiceDialog = ({ title, need, onClose, children }: Props) => {
  const router = useRouter();
  const pathname = usePathname();
  const { data: user, isPending, refetch } = useUser();
  const block = user && blockFor(user, need);
  const product = PRODUCTS.find((p) => p.url === pathname);
  // Decided when the pop-up opens, so a receipt or a pending notice is never replaced. The server refuses new orders anyway.
  const off = useServiceOff()(product?.service);
  const shopKnown = useShop().isSuccess;
  const started = useRef(false);
  if (user && !block && !off && shopKnown) started.current = true;
  const closed = off && !started.current;
  // Opening the first box straight away would push a phone's keyboard over the pop-up
  const box = useRef<HTMLDivElement>(null);

  return (
    <Dialog.Root open onOpenChange={(open) => !open && (onClose ? onClose() : router.push("/user", { scroll: false }))}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#0A222C]/50 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200" />
        <Dialog.Content
          ref={box}
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            box.current?.focus();
          }}
          // A stray tap outside must not throw away a half-filled order
          onPointerDownOutside={(e) => e.preventDefault()}
          onInteractOutside={(e) => e.preventDefault()}
          className={`${billsFont.className} fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-[22px] bg-white text-[15px] leading-[22px] text-pf-ink outline-none motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-8 motion-safe:duration-200 sm:inset-y-0 sm:my-auto sm:h-fit sm:max-h-[min(90dvh,800px)] sm:max-w-[560px] sm:rounded-[22px]`}
        >
          {closed ? (
            <Sheet
              title={title}
              footer={
                <ButtonLink href="/user" scroll={false} className="w-full">
                  Back to home
                </ButtonLink>
              }
            >
              <div role="status" className="flex gap-3">
                <Clock size={24} className="mt-0.5 shrink-0 text-pf-wait" aria-hidden="true" />
                <p>
                  <b className="block font-semibold">{product?.title} is not available right now</b>
                  Please try again later. Orders you have already placed are not affected.
                </p>
              </div>
            </Sheet>
          ) : user ? (
            block ? (
              <Sheet
                title="Confirm your details first"
                footer={
                  <ButtonLink href={block.url} className="w-full">
                    {block.button}
                  </ButtonLink>
                }
              >
                <div className="flex gap-3">
                  <ShieldCheck size={24} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                  <p>{block.text}</p>
                </div>
              </Sheet>
            ) : (
              children(user)
            )
          ) : (
            <Sheet title={title}>
              {isPending ? (
                <>
                  <Skeleton className="h-16" />
                  <Skeleton className="h-24" />
                  <Skeleton className="h-16" />
                </>
              ) : (
                <LoadFailed what="Your account" onRetry={() => refetch()} />
              )}
            </Sheet>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

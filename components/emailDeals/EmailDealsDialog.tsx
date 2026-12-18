"use client";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { answerEmailDeals, EMAIL_DEALS_KEY, EmailDeals } from "@/utils/emailDeals";
import { errorText } from "@/utils/refills";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FormEvent, useState } from "react";

const button = "min-h-[48px] w-full rounded-xl font-semibold hover:opacity-90 disabled:opacity-60";

type Props = { email: string; onClose: () => void; onNo?: () => void };

/** Asks for the address offers should go to, then tells the customer to confirm from their inbox. */
export const EmailDealsDialog = ({ email: saved, onClose, onNo }: Props) => {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState(saved);
  const [sentTo, setSentTo] = useState("");
  const yes = useMutation({
    mutationFn: (to: string) => answerEmailDeals("yes", to),
    onSuccess: (data: EmailDeals) => {
      queryClient.setQueryData(EMAIL_DEALS_KEY, data);
      if (data.status === "confirmed") onClose();
      else setSentTo(data.email);
    },
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!yes.isPending) yes.mutate(email.trim());
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        // Start on the notice itself: starting in the email box would open the keyboard on phones
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).focus();
        }}
        className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[400px] gap-0 overflow-y-auto rounded-2xl bg-white p-6 text-pf-ink sm:rounded-2xl [&>button:last-child]:right-2 [&>button:last-child]:top-2 [&>button:last-child]:grid [&>button:last-child]:h-11 [&>button:last-child]:w-11 [&>button:last-child]:place-items-center focus:outline-none"
      >
        {sentTo ? (
          <div role="status">
            <DialogTitle className="pr-10 text-xl leading-7 text-primary">Check your email</DialogTitle>
            <DialogDescription className="mb-5 mt-2 break-words text-[15px] leading-6 text-pf-ink">
              We sent a link to <strong>{sentTo}</strong>. Open it to start getting deals. If you can&apos;t find it, check your
              spam folder.
            </DialogDescription>
            <button type="button" onClick={onClose} className={`${button} bg-primary text-white`}>
              OK
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <DialogTitle className="pr-10 text-xl leading-7 text-primary">Want data deals by email?</DialogTitle>
            <DialogDescription className="mb-4 mt-2 text-[15px] leading-6 text-pf-ink">
              Get Airtel CG and other PlanetF offers in your inbox.
            </DialogDescription>
            <label htmlFor="deals-email" className="mb-1.5 block text-sm font-semibold">
              Send them to
            </label>
            <input
              id="deals-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={yes.isError}
              aria-describedby={yes.isError ? "deals-error" : undefined}
              className="h-12 w-full rounded-xl border border-pf-muted bg-white px-3 text-base focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {yes.isError && (
              <p id="deals-error" role="alert" className="mt-2 text-sm text-red-700">
                {errorText(yes.error)}
              </p>
            )}
            <button type="submit" disabled={yes.isPending} className={`${button} mt-4 bg-primary text-white`}>
              {yes.isPending ? "Sending..." : "Yes, send me deals"}
            </button>
            {onNo && (
              <button type="button" disabled={yes.isPending} onClick={onNo} className={`${button} mt-2 bg-pf-canvas text-primary`}>
                No thanks
              </button>
            )}
            <p className="mt-4 text-[13px] leading-[18px] text-pf-muted">You can unsubscribe at any time.</p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

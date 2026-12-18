"use client";

import { answerEmailDeals, EMAIL_DEALS_KEY, getEmailDeals } from "@/utils/emailDeals";
import { pendingClaim } from "@/utils/giveawayClaim";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { EmailDealsDialog } from "./EmailDealsDialog";

/** Shown on the dashboard only, so it never interrupts a purchase. If the backend can't answer, nobody is asked. */
export const EmailDealsNotice = () => {
  const queryClient = useQueryClient();
  const { data } = useQuery({ queryKey: EMAIL_DEALS_KEY, queryFn: getEmailDeals, retry: false, refetchOnWindowFocus: false });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Not while they are being taken back to a giveaway
    if (data?.ask && !pendingClaim()) setOpen(true);
  }, [data?.ask]);

  if (!open || !data) return null;

  /** The notice closes at once. If saving fails, they are simply asked again next time. */
  const leave = async (answer: "no" | "later") => {
    setOpen(false);
    try {
      queryClient.setQueryData(EMAIL_DEALS_KEY, await answerEmailDeals(answer));
    } catch {}
  };

  return <EmailDealsDialog email={data.email} onClose={() => (data.ask ? leave("later") : setOpen(false))} onNo={() => leave("no")} />;
};

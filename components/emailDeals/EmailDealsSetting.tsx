"use client";

import { SwitchRow } from "@/components/calm/SwitchRow";
import { answerEmailDeals, EMAIL_DEALS_KEY, getEmailDeals } from "@/utils/emailDeals";
import { errorText } from "@/utils/refills";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { EmailDealsDialog } from "./EmailDealsDialog";

/** "Deals by email" on/off in settings. Hidden until the backend has the feature. */
export const EmailDealsSetting = () => {
  const queryClient = useQueryClient();
  const { data } = useQuery({ queryKey: EMAIL_DEALS_KEY, queryFn: getEmailDeals, retry: false, refetchOnWindowFocus: false });
  const [asking, setAsking] = useState(false);
  const off = useMutation({
    mutationFn: () => answerEmailDeals("no"),
    onSuccess: (saved) => queryClient.setQueryData(EMAIL_DEALS_KEY, saved),
  });
  if (!data?.ready) return null;

  const pending = data.status === "pending";
  const on = data.status === "confirmed";

  return (
    <div>
      <SwitchRow
        title="Deals by email"
        sub={on ? `Sent to ${data.email}` : pending ? `Waiting for you to confirm from ${data.email}` : "Data offers in your inbox"}
        on={on}
        busy={off.isPending}
        onChange={(next) => (next ? setAsking(true) : off.mutate())}
      />
      {off.isError && (
        <p role="alert" className="pb-3 text-sm text-pf-bad">
          {errorText(off.error)}
        </p>
      )}
      {asking && <EmailDealsDialog email={data.email} onClose={() => setAsking(false)} />}
    </div>
  );
};

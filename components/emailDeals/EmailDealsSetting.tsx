"use client";

import CustomCard from "@/components/CustomCard";
import { Switch } from "@/components/ui/switch";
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
    <CustomCard hover className="bg-[#FDFDFD] !text-[#000000CC]  md:px-8 ">
      <div className=" flex gap-3 sm:gap-0  sm:items-center justify-between">
        <label htmlFor="deals-switch" className="text-base sm:text-3xl font-semibold text-left">
          Deals by Email
        </label>
        <Switch id="deals-switch" checked={on} disabled={off.isPending} onCheckedChange={(next) => (next ? setAsking(true) : off.mutate())} />
      </div>
      {(on || pending) && (
        <p className="mt-2 break-words text-sm">{on ? `Sent to ${data.email}` : `Waiting for you to confirm from ${data.email}`}</p>
      )}
      {off.isError && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {errorText(off.error)}
        </p>
      )}
      {asking && <EmailDealsDialog email={data.email} onClose={() => setAsking(false)} />}
    </CustomCard>
  );
};

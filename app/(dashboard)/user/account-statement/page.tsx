"use client";

import { Button, Card, Field, Narrow, Note, Segments } from "@/components/calm/ui";
import { useUser } from "@/hooks/auth/useUser";
import { errorText, today } from "@/utils/refills";
import { pay } from "@/utils/purchase";
import { useMutation } from "@tanstack/react-query";
import { CircleAlert, MailCheck } from "lucide-react";
import { useState } from "react";

const AccountStatement = () => {
  const { data: user } = useUser();
  const [from, setFrom] = useState(`${today().slice(0, 8)}01`);
  const [to, setTo] = useState(today());
  const [format, setFormat] = useState<"pdf" | "excel">("pdf");
  const send = useMutation({ mutationFn: () => pay("/account-statement", { from, to, format }) });

  return (
    <Narrow>
      <Card>
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            send.mutate();
          }}
        >
          <p className="text-pf-muted">Choose the dates and we&apos;ll send your statement to your email.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="From" type="date" required max={to || today()} value={from} onChange={(e) => setFrom(e.target.value)} />
            <Field label="To" type="date" required min={from} max={today()} value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">File type</span>
            <Segments<"pdf" | "excel">
              label="File type"
              options={[
                { value: "pdf", label: "PDF" },
                { value: "excel", label: "Excel" },
              ]}
              value={format}
              onChange={setFormat}
            />
          </div>
          <Field label="Email" readOnly value={user?.user?.email ?? ""} />
          {send.isError && (
            <Note icon={CircleAlert} tone="bad">
              {errorText(send.error).replace(/^We lost the connection.*/, "We couldn't reach PlanetF. Check your connection and try again.")}
            </Note>
          )}
          {send.isSuccess && (
            <p role="status" className="flex gap-2.5 rounded-[14px] bg-[#F0F6F3] px-3.5 py-3 text-sm">
              <MailCheck size={18} className="mt-px shrink-0 text-pf-good" aria-hidden="true" />
              {send.data.message || "Your statement is on its way to your email."}
            </p>
          )}
          <Button type="submit" busy={send.isPending}>
            Send statement
          </Button>
        </form>
      </Card>
    </Narrow>
  );
};

export default AccountStatement;

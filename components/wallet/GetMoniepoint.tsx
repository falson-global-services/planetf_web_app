"use client";

import { Button, copyText, digits, Field, FieldError, money, Note } from "@/components/calm/ui";
import { ServiceDialog, Sheet } from "@/components/services/ServiceDialog";
import { moniepointOf, useBankAccounts } from "@/hooks/queries/useBankAccounts";
import moniepoint from "@/images/moniepoint.png";
import { verifyBvn } from "@/mutation/verifyBvn";
import { UserProfile } from "@/types/auth";
import { errorText } from "@/utils/refills";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CircleCheck, Clock, Copy, LoaderCircle, ShieldCheck, UserRound } from "lucide-react";
import Image from "next/image";
import { FormEvent, useEffect, useState } from "react";

const Tile = () => (
  <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-[13px] border border-pf-line bg-white">
    <Image src={moniepoint} alt="" className="h-8 w-8 object-contain" />
  </span>
);

/** The offer under the account numbers. It goes away once the customer has the account. */
export const GetMoniepoint = ({ user }: { user: UserProfile }) => {
  const [open, setOpen] = useState(false);
  const { data: accounts } = useBankAccounts();
  if (!open && (!accounts || moniepointOf(accounts))) return null;

  return (
    <>
      <div className="mt-3 flex items-center gap-3 rounded-[16px] bg-pf-tint p-3">
        <Tile />
        <span className="min-w-0 flex-1">
          <b className="block font-semibold">Moniepoint account</b>
          <span className="block text-[13px] leading-[19px] text-pf-muted">{user.user.bvn ? "Your BVN is verified. Get your account number." : "Verify your BVN to get your own account number."}</span>
        </span>
        <Button size="sm" onClick={() => setOpen(true)} aria-label="Get a Moniepoint account" className="shrink-0">
          Get it
        </Button>
      </div>
      {open && (
        <ServiceDialog title="Get a Moniepoint account" need="none" onClose={() => setOpen(false)}>
          {(me) => <Steps user={me} onClose={() => setOpen(false)} />}
        </ServiceDialog>
      )}
    </>
  );
};

const WAIT = 60_000;

const Steps = ({ user, onClose }: { user: UserProfile; onClose: () => void }) => {
  const queryClient = useQueryClient();
  const me = user.user;
  const [bvn, setBvn] = useState("");
  const [tried, setTried] = useState(false);
  const [slow, setSlow] = useState(false);
  const check = useMutation({
    mutationFn: () => verifyBvn({ email: me.email, bvn }),
    onSuccess: () => {
      setBvn("");
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
    },
  });
  const verified = !!me.bvn || check.isSuccess;
  const { data: accounts, refetch } = useBankAccounts(verified && !slow ? 5000 : false);
  const account = moniepointOf(accounts);
  const waiting = verified && !account;

  useEffect(() => {
    if (!waiting || slow) return;
    refetch();
    const timer = setTimeout(() => setSlow(true), WAIT);
    return () => clearTimeout(timer);
  }, [waiting, slow, refetch]);

  if (account) {
    return (
      <Sheet
        title="Your account is ready"
        footer={
          <Button className="w-full" onClick={() => copyText(account.account_number, "Account number copied")}>
            <Copy size={18} aria-hidden="true" /> Copy account number
          </Button>
        }
      >
        <div className="flex items-center gap-3 rounded-[16px] border border-pf-line p-4">
          <Tile />
          <span className="min-w-0">
            <span className="block text-[13px] leading-[19px] text-pf-muted">{account.bank_name}</span>
            <span className="block text-[22px] font-semibold leading-8 tabular-nums">{account.account_number}</span>
            <span className="block text-sm [overflow-wrap:anywhere]">{account.account_name}</span>
          </span>
        </div>
        <Note icon={CircleCheck}>This number is yours. Send money to it from any bank app and your wallet fills by itself. The charge is 1% of what you send.</Note>
      </Sheet>
    );
  }

  if (verified) {
    return (
      <Sheet
        title={slow ? "Your account is on the way" : "Getting your account"}
        footer={
          <Button className="w-full" look={slow ? "primary" : "line"} onClick={onClose}>
            {slow ? "Okay" : "Close, I'll check later"}
          </Button>
        }
      >
        <div role="status" className="flex gap-3">
          {slow ? <Clock size={24} className="mt-0.5 shrink-0 text-pf-wait" aria-hidden="true" /> : <LoaderCircle size={24} className="mt-0.5 shrink-0 text-primary motion-safe:animate-spin" aria-hidden="true" />}
          <p>
            <b className="block font-semibold">Your BVN is verified</b>
            {slow
              ? "The bank is taking longer than usual. Check this page again in about 10 minutes. You won't need to verify or pay again."
              : "We are asking the bank for your account number. It usually takes less than a minute."}
          </p>
        </div>
      </Sheet>
    );
  }

  const fee = Number(user.others?.kyc_fee_bvn ?? 10);
  const wallet = Number(String(user.balances?.wallet ?? 0).replace(/,/g, ""));
  const short = fee > 0 && wallet < fee;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (bvn.length === 11 && !short && !check.isPending) check.mutate();
  };

  return (
    <Sheet
      title="Verify your BVN"
      footer={
        short ? (
          <Button className="w-full" onClick={onClose}>
            Add money first
          </Button>
        ) : (
          <Button type="submit" form="get-moniepoint" className="w-full" busy={check.isPending}>
            Verify and get my account
          </Button>
        )
      }
    >
      <p>Moniepoint needs your BVN before it can give you an account number. You only do this once.</p>
      {short ? (
        <Note tone="wait">
          The check costs {money(fee)} from your wallet, and you have {money(wallet)}. Add money with any other option on this page, then come back.
        </Note>
      ) : (
        <form id="get-moniepoint" onSubmit={submit} noValidate className="flex flex-col gap-4">
          <Field
            label="BVN number"
            inputMode="numeric"
            autoComplete="off"
            placeholder="11 digits"
            value={bvn}
            onChange={(e) => setBvn(digits(e.target.value, 11))}
            hint={`${fee > 0 ? `The check costs ${money(fee)}, taken from your wallet` : "This check is free"}. Dial *565*0# to see your BVN`}
            error={tried && bvn.length !== 11 ? "A BVN has 11 digits" : undefined}
          />
          <FieldError>{check.isError ? errorText(check.error) || "We couldn't check that. Please try again." : undefined}</FieldError>
        </form>
      )}
      {me.full_name?.trim() && <Note icon={UserRound}>The name on your BVN must match your PlanetF name: {me.full_name.trim()}.{fee > 0 && !short ? " You still pay for the check if it doesn't match." : ""}</Note>}
      <Note icon={ShieldCheck}>We use your BVN only to confirm your name and open this account. It can&apos;t be used to take money from your bank.</Note>
    </Sheet>
  );
};

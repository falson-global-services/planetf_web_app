"use client";

import { Button, ButtonLink, Card, CardHead, digits, Field, FieldError, IconTile, LoadFailed, money, Narrow, Note, Row, Rows, Segments, Select, Skeleton } from "@/components/calm/ui";
import { useUser } from "@/hooks/auth/useUser";
import { verifyBvn, verifyNin } from "@/mutation/verifyBvn";
import { verifyIdentity } from "@/mutation/verifyIdentity";
import { errorText } from "@/utils/refills";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { BadgeCheck, Check, UserCheck, Mail, MapPin, ScanFace, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { toast } from "sonner";

const STATES =
  "Abia,Adamawa,Akwa Ibom,Anambra,Bauchi,Bayelsa,Benue,Borno,Cross River,Delta,Ebonyi,Edo,Ekiti,Enugu,FCT Abuja,Gombe,Imo,Jigawa,Kaduna,Kano,Katsina,Kebbi,Kogi,Kwara,Lagos,Nasarawa,Niger,Ogun,Ondo,Osun,Oyo,Plateau,Rivers,Sokoto,Taraba,Yobe,Zamfara".split(",");
type Id = "BVN" | "NIN";
/** For servers that don't send the price yet */
const CHARGE: Record<Id, number> = { BVN: 10, NIN: 65 };

const Kyc = () => {
  const queryClient = useQueryClient();
  const { data, isPending, refetch } = useUser();
  const [id, setId] = useState<Id>("BVN");
  const [number, setNumber] = useState("");
  const [tried, setTried] = useState(false);
  const [added, setAdded] = useState<Id[]>([]);
  const [wantsNin, setWantsNin] = useState(false);
  const me = data?.user;
  const email = me?.email ?? "";

  const check = useMutation({
    mutationFn: (kind: Id) => (kind === "BVN" ? verifyBvn({ email, bvn: number }) : verifyNin({ email, nin: number })),
    onSuccess: (reply, kind) => {
      toast.success(reply.data?.message || "Thanks, we have confirmed your details");
      setAdded((all) => [...all, kind]);
      setNumber("");
      setTried(false);
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
    },
  });

  if (!me) {
    return <Narrow>{isPending ? <Skeleton className="h-96 !bg-pf-line" /> : <Card><LoadFailed what="Your details" onRetry={() => refetch()} /></Card>}</Narrow>;
  }

  const has = { BVN: !!me.bvn || added.includes("BVN"), NIN: !!me.nin || added.includes("NIN") };
  const verified = has.BVN || has.NIN;
  // Older servers take only one of the two
  const takesBoth = me.add_bvn !== undefined;
  const asking: Id | null = !verified ? id : !takesBoth ? null : !has.BVN ? "BVN" : !has.NIN && wantsNin ? "NIN" : null;
  const fee = (kind: Id) => Number((kind === "BVN" ? data?.others?.kyc_fee_bvn : data?.others?.kyc_fee_nin) ?? CHARGE[kind]);
  const needsBvn = verified && asking === "BVN";
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (asking && number.length === 11) check.mutate(asking);
  };

  return (
    <Narrow>
      <Card>
        <p className="text-pf-muted">
          {needsBvn
            ? `You are verified with your NIN. Add your BVN too: it ${me.bvn_needed == 1 ? "opens every service and " : ""}gets you more bank accounts for adding money.`
            : verified
              ? "You are verified. You can use every service."
              : "Confirm who you are to open every service and lift your limits."}
        </p>
        {me.face_check_message && (
          <div className="mt-3">
            <Note icon={ScanFace} tone="wait">
              {me.face_check_message}
            </Note>
          </div>
        )}
        <Rows className="mt-1">
          <Row
            lead={<IconTile icon={me.email_valid ? Check : Mail} />}
            title="Email"
            sub={me.email_valid ? "Verified" : "Not verified yet"}
            end={
              !me.email_valid && (
                <Link href="/email-verify" className="inline-flex min-h-[44px] items-center px-1 text-sm font-semibold text-primary hover:underline">
                  Verify
                </Link>
              )
            }
          />
          {(["BVN", "NIN"] as Id[]).map((kind) => (
            <Row
              key={kind}
              lead={<IconTile icon={has[kind] ? BadgeCheck : UserCheck} />}
              title={kind}
              sub={has[kind] ? "Verified" : kind === "NIN" && has.BVN ? "Not added (optional)" : "Not added yet"}
              end={
                kind === "NIN" && has.BVN && !has.NIN && takesBoth && !wantsNin && (
                  <button type="button" onClick={() => setWantsNin(true)} className="inline-flex min-h-[44px] items-center px-1 text-sm font-semibold text-primary hover:underline">
                    Add
                  </button>
                )
              }
            />
          ))}
        </Rows>
        {asking && (
          <form onSubmit={submit} noValidate className="mt-3 flex flex-col gap-4">
            {!verified && (
              <Segments<Id>
                label="What do you want to use?"
                options={[
                  { value: "BVN", label: "BVN" },
                  { value: "NIN", label: "NIN" },
                ]}
                value={id}
                onChange={(next) => {
                  setId(next);
                  setNumber("");
                  setTried(false);
                  check.reset();
                }}
              />
            )}
            {!verified && (
              <p className="text-sm text-pf-muted">
                {id === "BVN" ? (
                  <>
                    <strong className="font-semibold text-pf-ink">Recommended.</strong> Your BVN gets you more bank accounts for adding money.
                  </>
                ) : (
                  <>
                    <strong className="font-semibold text-pf-ink">We recommend your BVN.</strong> Some bank accounts can&apos;t be opened with a NIN alone.
                  </>
                )}
              </p>
            )}
            <Field
              label={`${asking} number`}
              inputMode="numeric"
              autoComplete="off"
              placeholder="11 digits"
              value={number}
              onChange={(e) => setNumber(digits(e.target.value, 11))}
              hint={`${fee(asking) > 0 ? `The check costs ${money(fee(asking))}, taken from your wallet` : "This check is free"}${!verified && takesBoth && asking === "NIN" ? ". You can add your BVN later" : ""}`}
              error={tried && number.length !== 11 ? `A ${asking} has 11 digits` : undefined}
            />
            <FieldError>{check.isError ? errorText(check.error) || "We couldn't check that. Please try again." : undefined}</FieldError>
            <Button type="submit" busy={check.isPending}>
              {verified ? `Verify my ${asking}` : "Verify me"}
            </Button>
            <Note icon={ShieldCheck}>The Central Bank of Nigeria asks every wallet to carry a BVN or NIN. We use it only to confirm your name.</Note>
          </form>
        )}
      </Card>
      {verified && <Address email={email} dob={me.dob ?? ""} now={me.address ?? ""} />}
    </Narrow>
  );
};

const Address = ({ email, dob, now }: { email: string; dob: string; now: string }) => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ street: "", city: "", state: "" });
  const [tried, setTried] = useState(false);
  const save = useMutation({
    mutationFn: () => verifyIdentity({ email, dob, street: form.street.trim(), city: form.city.trim(), state: form.state }),
    onSuccess: () => {
      toast.success("Address saved");
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
    },
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (form.street.trim() && form.city.trim() && form.state) save.mutate();
  };
  const missing = (value: string, message: string) => (tried && !value.trim() ? message : undefined);

  return (
    <Card>
      <CardHead title="Your address" />
      {save.isSuccess ? (
        <div className="mt-2 flex flex-col gap-4">
          <Note icon={MapPin}>Saved. You are all set.</Note>
          <ButtonLink href="/user">Back to home</ButtonLink>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="mt-2 flex flex-col gap-4">
          {now && <p className="text-sm text-pf-muted [overflow-wrap:anywhere]">Saved now: {now.replace(/;\s*/g, ", ")}</p>}
          <Field label="House number and street" autoComplete="street-address" placeholder="12 Allen Avenue" value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} error={missing(form.street, "Enter your street")} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="City or town" autoComplete="address-level2" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} error={missing(form.city, "Enter your city or town")} />
            <Select label="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} error={missing(form.state, "Choose your state")}>
              <option value="">Choose a state</option>
              {STATES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </Select>
          </div>
          <FieldError>{save.isError ? errorText(save.error) || "That didn't save. Please try again." : undefined}</FieldError>
          <Button type="submit" busy={save.isPending}>
            Save address
          </Button>
        </form>
      )}
    </Card>
  );
};

export default Kyc;

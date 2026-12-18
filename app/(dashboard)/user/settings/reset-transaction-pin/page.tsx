"use client";

import { PasswordField } from "@/components/calm/PasswordField";
import { Button, Card, digits, Field, FieldError, LoadFailed, Narrow, Skeleton } from "@/components/calm/ui";
import { useUser } from "@/hooks/auth/useUser";
import { completePinReset, requestPinReset } from "@/mutation/resetPin";
import { errorText } from "@/utils/refills";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { toast } from "sonner";

const ResetPin = () => {
  const router = useRouter();
  const { data: user, isPending, refetch } = useUser();
  const email = user?.user?.email?.trim() ?? "";
  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState("");
  const [pin, setPin] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState<"code" | "save" | null>(null);
  const [error, setError] = useState("");

  const run = async (what: "code" | "save", action: () => Promise<void>) => {
    setError("");
    setBusy(what);
    try {
      await action();
    } catch (e) {
      setError(errorText(e));
    }
    setBusy(null);
  };

  const sendCode = () =>
    run("code", async () => {
      await requestPinReset(email);
      setCode("");
      setCodeSent(true);
    });

  const save = (event: FormEvent) => {
    event.preventDefault();
    if (code.length !== 6) return setError("Enter the 6-digit code from your email.");
    if (pin.length !== 4) return setError("Your new PIN must be 4 digits.");
    if (pin === "1234") return setError("1234 is the default PIN. Choose a different one.");
    if (pin !== again) return setError("The two PINs don't match.");
    run("save", async () => {
      await completePinReset(email, code, pin);
      toast.success("PIN changed. Use the new one for your next payment.");
      router.push("/user/settings");
    });
  };

  return (
    <Narrow className="!max-w-[560px]">
      <Card>
        {!user ? (
          isPending ? <Skeleton className="h-28" /> : <LoadFailed what="Your account" onRetry={() => refetch()} />
        ) : !email ? (
          <p>There is no email on your account, so we can&apos;t send a code. Please contact support.</p>
        ) : !codeSent ? (
          <div className="flex flex-col gap-4">
            <p className="[overflow-wrap:anywhere]">
              We&apos;ll send a 6-digit code to <b className="font-semibold">{email}</b>.
            </p>
            <FieldError>{error}</FieldError>
            <Button onClick={sendCode} busy={busy === "code"}>
              Send me the code
            </Button>
          </div>
        ) : (
          <form onSubmit={save} noValidate className="flex flex-col gap-4">
            <p role="status" className="text-pf-muted [overflow-wrap:anywhere]">
              We sent a code to <b className="font-semibold text-pf-ink">{email}</b>. It works for 10 minutes. Check your spam folder too.
            </p>
            <Field label="Code from your email" autoFocus inputMode="numeric" autoComplete="one-time-code" placeholder="6 digits" value={code} onChange={(e) => setCode(digits(e.target.value, 6))} />
            <PasswordField label="New 4-digit PIN" inputMode="numeric" autoComplete="new-password" value={pin} onChange={(e) => setPin(digits(e.target.value, 4))} />
            <PasswordField label="Type the new PIN again" inputMode="numeric" autoComplete="new-password" value={again} onChange={(e) => setAgain(digits(e.target.value, 4))} />
            <FieldError>{error}</FieldError>
            <Button type="submit" busy={busy === "save"} disabled={!!busy}>
              Save my PIN
            </Button>
            <Button look="plain" onClick={sendCode} busy={busy === "code"} disabled={!!busy}>
              Send the code again
            </Button>
          </form>
        )}
      </Card>
    </Narrow>
  );
};

export default ResetPin;

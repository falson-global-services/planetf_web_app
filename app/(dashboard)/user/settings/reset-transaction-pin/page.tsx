"use client";

import { CustomTitle } from "@/components/Form/CustomTitle";
import { Spinner } from "@/components/Spinner";
import { useUser } from "@/hooks/auth/useUser";
import { completePinReset, requestPinReset } from "@/mutation/resetPin";
import { useRouter } from "next/navigation";
import React, { FormEvent, useState } from "react";
import Swal from "sweetalert2";

const inputClass = "w-full text-base border-slate-300 px-4 py-3 rounded-md border";
const buttonClass =
  "min-h-[48px] inline-flex items-center justify-center rounded-md font-medium bg-[#164e63] hover:opacity-90 disabled:opacity-70 text-white w-full px-4 py-3";
const digits = (value: string, max: number) => value.replace(/\D/g, "").slice(0, max);

const ResetTransactionPin = () => {
  const router = useRouter();
  const { data: user, isLoading } = useUser();
  const email = user?.user?.email?.trim() ?? "";

  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState("");
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (action: () => Promise<void>) => {
    setError("");
    setBusy(true);
    try {
      await action();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const sendCode = () =>
    run(async () => {
      await requestPinReset(email);
      setCode("");
      setCodeSent(true);
    });

  const savePin = (event: FormEvent) => {
    event.preventDefault();
    if (code.length !== 6) return setError("Enter the 6-digit code from your email.");
    if (pin.length !== 4) return setError("Your new PIN must be 4 digits.");
    if (pin === "1234") return setError("1234 is the default PIN. Choose a different one.");
    if (pin !== confirmPin) return setError("The two PINs don't match.");
    run(async () => {
      await completePinReset(email, code, pin);
      await Swal.fire({ icon: "success", title: "PIN changed", text: "Use your new PIN for your next transaction." });
      router.push("/user/settings");
    });
  };

  return (
    <div className="flex flex-col gap-8 min-h-screen">
      <CustomTitle title="Reset Transaction PIN" desc="We'll email you a code, then you choose a new 4-digit PIN." />
      <div className="w-full md:max-w-md bg-white rounded-xl shadow-lg p-5 md:p-8">
        {isLoading ? (
          <p className="text-slate-600">Loading your account…</p>
        ) : !email ? (
          <p className="text-slate-600">
            We couldn&apos;t find an email on your account, so we can&apos;t send a code. Please contact support.
          </p>
        ) : !codeSent ? (
          <>
            <p className="text-slate-600">
              We&apos;ll send a 6-digit code to <b className="text-slate-900 break-all">{email}</b>.
            </p>
            <button type="button" onClick={sendCode} disabled={busy} className={`${buttonClass} mt-5`}>
              {busy ? <Spinner /> : "Send me the code"}
            </button>
          </>
        ) : (
          <form onSubmit={savePin} noValidate className="flex flex-col gap-4">
            <p role="status" className="text-slate-600">
              We sent a code to <b className="text-slate-900 break-all">{email}</b>. It works for 10 minutes. Check your
              spam folder too.
            </p>
            <div>
              <label htmlFor="code" className="block text-sm font-medium text-gray-900 mb-2">
                Code from your email
              </label>
              <input
                id="code"
                autoFocus
                inputMode="numeric"
                autoComplete="one-time-code"
                value={code}
                onChange={(e) => setCode(digits(e.target.value, 6))}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="pin" className="block text-sm font-medium text-gray-900 mb-2">
                New PIN (4 digits)
              </label>
              <input
                id="pin"
                type="password"
                inputMode="numeric"
                autoComplete="new-password"
                value={pin}
                onChange={(e) => setPin(digits(e.target.value, 4))}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="confirmPin" className="block text-sm font-medium text-gray-900 mb-2">
                New PIN again
              </label>
              <input
                id="confirmPin"
                type="password"
                inputMode="numeric"
                autoComplete="new-password"
                value={confirmPin}
                onChange={(e) => setConfirmPin(digits(e.target.value, 4))}
                className={inputClass}
              />
            </div>
            <button type="submit" disabled={busy} className={buttonClass}>
              {busy ? <Spinner /> : "Save my PIN"}
            </button>
            <button
              type="button"
              onClick={sendCode}
              disabled={busy}
              className="min-h-[44px] text-[#164e63] font-medium underline underline-offset-4"
            >
              Send a new code
            </button>
          </form>
        )}
        <p role="alert" className="text-red-600 text-sm mt-3 empty:hidden">
          {error}
        </p>
      </div>
    </div>
  );
};

export default ResetTransactionPin;

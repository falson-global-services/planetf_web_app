"use client";

import { Spinner } from "@/components/Spinner";
import { useCodeSignin } from "@/hooks/auth/useCodeSignin";
import { CodeSigninFormValues, codeSignInSchema } from "@/models/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import AuthLayout from "@/components/AuthLayout";
import { sendLoginCode } from "@/mutation/sendLoginCode";

const inputClass =
  "h-12 w-full rounded-xl border border-gray-200 bg-slate-50/80 px-4 text-sm text-gray-900 placeholder:text-gray-400 transition-all duration-200 focus:bg-white focus:outline-none focus:border-[#164e63] focus:ring-2 focus:ring-[#164e63]/10";

const FieldError = ({ msg }: { msg?: string }) => (
  <p className="text-[11px] text-red-500 flex items-center gap-1.5 mt-1">
    <span className="w-3.5 h-3.5 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center flex-shrink-0">
      !
    </span>
    {msg}
  </p>
);

const TwoFALogin = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const username = searchParams.get("username");

  const form = useForm<CodeSigninFormValues>({
    defaultValues: { user_name: "", code: "" },
    mode: "all",
    resolver: yupResolver(codeSignInSchema),
  });

  const { mutate: loginWithCode, isPending } = useCodeSignin();

  // The password was right, so email the code. Once on arrival, then only when they ask again.
  const [sending, setSending] = useState<"sending" | "sent" | "failed">("sending");
  const asked = useRef(false);
  const sendCode = useCallback(async () => {
    if (!username) return router.replace("/login");
    setSending("sending");
    try {
      await sendLoginCode(username);
      setSending("sent");
      toast.success("We sent a code to your email");
    } catch (e) {
      setSending("failed");
      toast.error((e as Error).message);
    }
  }, [router, username]);
  useEffect(() => {
    if (asked.current) return;
    asked.current = true;
    sendCode();
  }, [sendCode]);

  const handleSignin = useCallback(
    (values: CodeSigninFormValues) => {
      loginWithCode(
        { ...values, user_name: `${username}` },
        {
          onError: (error: any) => {
            toast.error(error?.message);
          },
          onSuccess: (response: any) => {
            toast.success(response?.data?.message);
            window.location.href = "/user";
          },
        }
      );
    },
    [loginWithCode, username]
  );

  const { formState: { errors }, handleSubmit, register } = form;

  return (
    <AuthLayout title="Two-Factor Authentication" desc="Enter the 2FA code sent to your email" center>
      <form className="flex flex-col gap-5" onSubmit={handleSubmit(handleSignin)}>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-gray-600">Authentication Code</label>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="Enter the code from your email"
            {...register("code")}
            className={inputClass}
          />
          {errors?.code && <FieldError msg={errors.code.message} />}
          <div className="flex flex-wrap items-center justify-between gap-x-3 text-[13px] text-gray-500">
            <span role="status">
              {sending === "sending" ? "Sending your code..." : sending === "sent" ? "Code sent. Check your inbox and spam folder." : "We couldn't send your code."}
            </span>
            <button type="button" disabled={sending === "sending"} onClick={sendCode} className="min-h-[44px] font-semibold text-[#164e63] hover:underline disabled:opacity-50">
              Send it again
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 mt-1">
          <button
            type="submit"
            disabled={isPending}
            className="h-[52px] flex-1 rounded-xl font-semibold text-sm text-white bg-[#164e63] hover:bg-[#0f3d52] active:scale-[0.99] transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-[#164e63]/20 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isPending ? <Spinner /> : "Verify & Sign In"}
          </button>
          <Link
            href="/login"
            className="h-[52px] flex-1 rounded-xl font-semibold text-sm text-gray-600 border border-gray-200 bg-slate-50 hover:bg-gray-100 active:scale-[0.99] transition-all duration-200 flex items-center justify-center"
          >
            Back to Login
          </Link>
        </div>

        <p className="text-center text-[13px] text-gray-400 mt-1">
          By signing in, you agree to our{" "}
          <Link href="/terms" className="text-[#164e63] hover:underline">
            Terms and Conditions
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default TwoFALogin;

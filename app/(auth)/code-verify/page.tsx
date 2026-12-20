"use client";
import { Spinner } from "@/components/Spinner";
import { VerifyOtpFormValues, VerifyOtpSchema } from "@/models/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useCodeVerification } from "@/hooks/auth/useCodeVerification";
import { useVerifyEmail } from "@/hooks/auth/useVerifyEmail";
import AuthLayout from "@/components/AuthLayout";

type Props = {};

const CodeVerify = (props: Props) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [user_email, setUserEmail] = useState(searchParams.get("email") || "");

  // After signing up the email is kept here, not in the address, so analytics never sees it.
  useEffect(() => {
    if (user_email) return;
    const saved = sessionStorage.getItem("pf_verify_email");
    if (saved) setUserEmail(saved);
    else router.replace("/email-verify");
  }, [router, user_email]);

  const form = useForm<VerifyOtpFormValues>({
    defaultValues: {
      email: "",
      code: "",
    },
    mode: "all",
    resolver: yupResolver(VerifyOtpSchema),
  });

  const { mutate: verifyCode, isPending } = useCodeVerification();

  const { mutate: sendCode, isPending: isSending } = useVerifyEmail();
  const resendCode = () =>
    sendCode(
      { email: user_email },
      {
        onError: (error: any) => toast.error(error?.message),
        onSuccess: (response: any) => toast.success(response?.message),
      }
    );

  const handleCodeVerification = useCallback(
    (values: VerifyOtpFormValues) => {
      const payload = {
        ...values,
        email: user_email,
      };
      verifyCode(payload, {
        onError: (error: any) => {
          toast.error(error?.message);
        },
        onSuccess: (response: any) => {
          toast.success(response?.message);
          sessionStorage.removeItem("pf_verify_email");
          router.push("/login");
        },
      });
    },
    [user_email, verifyCode, router]
  );

  const {
    formState: { errors },
    handleSubmit,
    register,
  } = form;

  return (
    <AuthLayout
      title="Verify your Account"
      desc={user_email ? `We sent a code to ${user_email}` : "We sent a code to your email"}
    >
      <form
        className="mt-8 flex flex-col gap-4 "
        onSubmit={handleSubmit(handleCodeVerification)}
      >
        <div className="my-2 flex w-full flex-col gap-1.5">
          <label htmlFor="code" className="text-sm font-semibold text-gray-600">
            Code from your email
          </label>
          <input
            id="code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            maxLength={8}
            placeholder="Enter the code"
            {...register("code", { setValueAs: (value) => String(value ?? "").trim() })}
            className="h-14 w-full rounded-xl border border-gray-200 bg-slate-50/80 px-4 text-xl font-semibold tracking-[0.3em] text-[#164e63] placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-gray-400 focus:bg-white focus:outline-none focus:border-[#164e63] focus:ring-2 focus:ring-[#164e63]/10"
          />
          <div className="flex items-center justify-between text-sm text-gray-500">
            <span>Check your spam folder too.</span>
            <button
              type="button"
              onClick={resendCode}
              disabled={isSending}
              className="min-h-[44px] whitespace-nowrap font-semibold text-[#164e63] hover:underline disabled:opacity-60"
            >
              {isSending ? "Sending" : "Resend code"}
            </button>
          </div>
        </div>

        {errors?.code && (
          <div className="text-red-400 text-xs flex items-center gap-1 mt-1">
            <div className="w-3 h-3 rounded-full text-white bg-red-500 flex items-center justify-center">
              !
            </div>
            <p>{errors?.code?.message}</p>
          </div>
        )}
        <div className="flex items-center gap-3 mb-4 my-2">
          <button
            type="submit"
            disabled={isPending}
            className="transition duration-200 shadow-sm inline-flex items-center justify-center rounded-md font-medium cursor-pointer focus:ring-4 focus:ring-opacity-50 bg-[#164e63] border border-[#164e63] hover:opacity-80  text-white w-full px-4 py-3"
          >
            {isPending ? <Spinner /> : "Verify Account"}
          </button>
        </div>
      </form>
    </AuthLayout>
  );
};

export default CodeVerify;

"use client";

import { Spinner } from "@/components/Spinner";
import { useCodeSignin } from "@/hooks/auth/useCodeSignin";
import { CodeSigninFormValues, codeSignInSchema } from "@/models/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useCallback } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import AuthLayout from "@/components/AuthLayout";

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
            placeholder="Enter the code from your email"
            {...register("code")}
            className={inputClass}
          />
          {errors?.code && <FieldError msg={errors.code.message} />}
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

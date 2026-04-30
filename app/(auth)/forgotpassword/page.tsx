"use client";

import { Spinner } from "@/components/Spinner";
import { useRequestPasswordReset } from "@/hooks/auth/useRequestPasswordReset";
import { ForgotPasswordFormOneValues, forgotPasswordSchemaOne } from "@/models/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import Link from "next/link";
import { useRouter } from "next/navigation";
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

const ForgotPassword = () => {
  const router = useRouter();

  const form = useForm<ForgotPasswordFormOneValues>({
    defaultValues: { email: "" },
    mode: "all",
    resolver: yupResolver(forgotPasswordSchemaOne),
  });

  const { mutate: requestPasswordReset, isPending } = useRequestPasswordReset();

  const handleRequestPasswordReset = useCallback(
    (values: ForgotPasswordFormOneValues) => {
      requestPasswordReset(values, {
        onError: (error: any) => {
          toast.error(error?.message);
        },
        onSuccess: (response: any) => {
          toast.success(response?.message);
          router.push(`/resetpassword?email=${encodeURIComponent(values.email)}`);
        },
      });
    },
    [requestPasswordReset, router]
  );

  const { formState: { errors }, handleSubmit, register } = form;

  return (
    <AuthLayout title="Forgot Password" desc="Enter your details and we'll send a reset code">
      <form className="flex flex-col gap-5" onSubmit={handleSubmit(handleRequestPasswordReset)}>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-gray-600">
            Email
          </label>
          <input
            type="text"
            placeholder="Enter your email"
            {...register("email")}
            className={inputClass}
          />
          {errors?.email && <FieldError msg={errors.email.message} />}
        </div>

        <div className="flex items-center gap-3 mt-1">
          <button
            type="submit"
            disabled={isPending}
            className="h-[52px] flex-1 rounded-xl font-semibold text-sm text-white bg-[#164e63] hover:bg-[#0f3d52] active:scale-[0.99] transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-[#164e63]/20 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isPending ? <Spinner /> : "Send Reset Code"}
          </button>
          <Link
            href="/login"
            className="h-[52px] flex-1 rounded-xl font-semibold text-sm text-gray-600 border border-gray-200 bg-slate-50 hover:bg-gray-100 active:scale-[0.99] transition-all duration-200 flex items-center justify-center"
          >
            Back to Login
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
};

export default ForgotPassword;

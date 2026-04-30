"use client";

import { Spinner } from "@/components/Spinner";
import { useConfirmResetPassword } from "@/hooks/auth/useConfirmResetPassword";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import AuthLayout from "@/components/AuthLayout";
import * as yup from "yup";

const schema = yup.object({
  email: yup.string().email("Invalid email").required("Email is required"),
  code: yup.string().required("Reset code is required"),
});

type FormValues = { email: string; code: string };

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

const ResetPassword = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormValues>({
    defaultValues: { email: "", code: "" },
    mode: "all",
    resolver: yupResolver(schema) as any,
  });

  const { mutate: confirmReset, isPending } = useConfirmResetPassword();

  useEffect(() => {
    const email = searchParams.get("email") || "";
    if (email) setValue("email", email);
  }, [searchParams, setValue]);

  const handleVerify = useCallback(
    (values: FormValues) => {
      confirmReset(values, {
        onError: (error: unknown) => {
          if (error instanceof Error) toast.error(error?.message);
        },
        onSuccess: (response: any) => {
          toast.success(response?.message || "Code verified successfully");
          router.push(
            `/confirm-reset?email=${encodeURIComponent(values.email)}&code=${encodeURIComponent(values.code)}`
          );
        },
      });
    },
    [confirmReset, router]
  );

  return (
    <AuthLayout title="Enter Reset Code" desc="Enter the code sent to your email to continue">
      <form className="flex flex-col gap-4" onSubmit={handleSubmit(handleVerify)}>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-gray-600">Email Address</label>
          <input
            type="email"
            placeholder="you@example.com"
            {...register("email")}
            className={inputClass}
          />
          {errors?.email && <FieldError msg={errors.email.message} />}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-gray-600">Reset Code</label>
          <input
            type="text"
            placeholder="Enter the code from your email"
            {...register("code")}
            className={inputClass}
          />
          {errors?.code && <FieldError msg={errors.code.message} />}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="h-[52px] w-full rounded-xl font-semibold text-sm text-white bg-[#164e63] hover:bg-[#0f3d52] active:scale-[0.99] transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-[#164e63]/20 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center mt-1"
        >
          {isPending ? <Spinner /> : "Verify Code"}
        </button>
      </form>
    </AuthLayout>
  );
};

export default ResetPassword;

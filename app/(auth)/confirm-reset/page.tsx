"use client";

import { Spinner } from "@/components/Spinner";
import { useSetNewPassword } from "@/hooks/auth/useSetNewPassword";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { OpenEyeIcon } from "@/icons/CloseEye";
import AuthLayout from "@/components/AuthLayout";
import * as yup from "yup";

const schema = yup.object().shape({
  password: yup
    .string()
    .required("New password is required")
    .min(8, "Password must be at least 8 characters"),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password"), undefined], "Passwords must match"),
});

type FormValues = yup.InferType<typeof schema>;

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

const ConfirmReset = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const code = searchParams.get("code") || "";

  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    defaultValues: { password: "", confirmPassword: "" },
    mode: "all",
    resolver: yupResolver(schema),
  });

  const { mutate: setNewPassword, isPending } = useSetNewPassword();

  const handleReset = useCallback(
    (values: FormValues) => {
      setNewPassword(
        { email, code, password: values.password, confirmPassword: values.confirmPassword ?? "" },
        {
          onError: (error: unknown) => {
            if (error instanceof Error) toast.error(error?.message);
          },
          onSuccess: (response: any) => {
            toast.success(response?.message || "Password reset successfully");
            router.push("/login");
          },
        }
      );
    },
    [setNewPassword, email, code, router]
  );

  return (
    <AuthLayout title="Set New Password" desc="Choose a strong new password for your account">
      <form onSubmit={handleSubmit(handleReset)} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-gray-600">New Password</label>
          <div className="relative">
            <input
              type={showNew ? "text" : "password"}
              placeholder="Create a strong password"
              {...register("password")}
              className={`${inputClass} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowNew((p) => !p)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <OpenEyeIcon />
            </button>
          </div>
          {errors?.password && <FieldError msg={errors.password.message} />}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-gray-600">Confirm Password</label>
          <div className="relative">
            <input
              type={showConfirm ? "text" : "password"}
              placeholder="Re-enter your new password"
              {...register("confirmPassword")}
              className={`${inputClass} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((p) => !p)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <OpenEyeIcon />
            </button>
          </div>
          {errors?.confirmPassword && <FieldError msg={errors.confirmPassword.message} />}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="h-[52px] w-full rounded-xl font-semibold text-sm text-white bg-[#164e63] hover:bg-[#0f3d52] active:scale-[0.99] transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-[#164e63]/20 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center mt-1"
        >
          {isPending ? <Spinner /> : "Reset Password"}
        </button>
      </form>
    </AuthLayout>
  );
};

export default ConfirmReset;

"use client";

import { Spinner } from "@/components/Spinner";
import { useSignup } from "@/hooks/auth/useSignUp";
import { SignUpFormValues, signUpSchema } from "@/models/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { OpenEyeIcon } from "@/icons/CloseEye";
import { track } from "@/utils/pixel";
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

const Register = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showText, setShowText] = useState(false);
  const [showConfirmText, setShowConfirmText] = useState(false);

  const form = useForm<SignUpFormValues>({
    defaultValues: {
      user_name: "",
      phoneno: "",
      email: "",
      password: "",
      confirmPassword: "",
      referral: "",
      full_name: "",
    },
    mode: "all",
    resolver: yupResolver(signUpSchema),
  });

  const { mutate: signUpUser, isPending } = useSignup();

  const handleSignUp = useCallback(
    (values: SignUpFormValues) => {
      signUpUser(values, {
        onError: (error: unknown) => {
          if (error instanceof Error) toast.error(error?.message);
        },
        onSuccess: (response: any) => {
          if (response?.data?.success === 1) {
            toast.success(response?.data?.message);
            track("CompleteRegistration");
            // Signing up already emailed them a code, so go straight to entering it
            sessionStorage.setItem("pf_verify_email", values.email);
            router.push("/code-verify");
          } else {
            toast.error(response?.data?.message);
          }
        },
      });
    },
    [router, signUpUser]
  );

  const { formState: { errors, isValid }, handleSubmit, register, setValue } = form;

  useEffect(() => {
    const code = searchParams.get("referral") || "";
    if (code) setValue("referral", code);
  }, [searchParams, setValue]);

  return (
    <AuthLayout title="Create Account" desc="Fill in the details below to get started">
      <form className="flex flex-col gap-4" onSubmit={handleSubmit(handleSignUp)}>
        {/* Full name */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-gray-600">Full Name</label>
          <input
            type="text"
            placeholder="Enter your full name"
            {...register("full_name")}
            onBlur={(e) => setValue("full_name", e.target.value.trim())}
            className={inputClass}
          />
          {errors?.full_name && <FieldError msg={errors.full_name.message} />}
        </div>

        {/* Username */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-gray-600">Username</label>
          <input
            type="text"
            placeholder="Choose a username"
            {...register("user_name")}
            className={inputClass}
          />
          {errors?.user_name && <FieldError msg={errors.user_name.message} />}
        </div>

        {/* Email */}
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

        {/* Phone */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-gray-600">Phone Number</label>
          <input
            type="text"
            placeholder="08012345678"
            {...register("phoneno")}
            className={inputClass}
            onKeyPress={(e) => { if (!/^\d+$/.test(e.key)) e.preventDefault(); }}
            onKeyUp={(e) => {
              const t = e.target as HTMLInputElement;
              if (t.value.length === 11) t.blur();
            }}
          />
          {errors?.phoneno && <FieldError msg={errors.phoneno.message} />}
        </div>

        {/* Password */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-gray-600">Password</label>
          <div className="relative">
            <input
              type={showText ? "text" : "password"}
              placeholder="Create a strong password"
              {...register("password")}
              className={`${inputClass} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowText((p) => !p)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <OpenEyeIcon />
            </button>
          </div>
          {errors?.password && <FieldError msg={errors.password.message} />}
        </div>

        {/* Confirm password */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-gray-600">Confirm Password</label>
          <div className="relative">
            <input
              type={showConfirmText ? "text" : "password"}
              placeholder="Re-enter your password"
              {...register("confirmPassword")}
              className={`${inputClass} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowConfirmText((p) => !p)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <OpenEyeIcon />
            </button>
          </div>
          {errors?.confirmPassword && <FieldError msg={errors.confirmPassword.message} />}
        </div>

        {/* Referral */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-gray-600">
            Referral Code{" "}
            <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <input
            type="text"
            placeholder="Enter referral code"
            {...register("referral")}
            className={inputClass}
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isPending || !isValid}
          className="h-[52px] w-full rounded-xl font-semibold text-sm text-white bg-[#164e63] hover:bg-[#0f3d52] active:scale-[0.99] transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-[#164e63]/20 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center mt-1"
        >
          {isPending ? <Spinner /> : "Create Your Account"}
        </button>
      </form>
    </AuthLayout>
  );
};

export default Register;

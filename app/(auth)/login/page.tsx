"use client";

import { Spinner } from "@/components/Spinner";
import { useEmailSignin } from "@/hooks/auth/useEmailSignin";
import { OpenEyeIcon } from "@/icons/CloseEye";
import { SigninFormValues, signInSchema } from "@/models/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useGetSupport } from "@/hooks/queries/useGetSupport";
import { ScreenLoader } from "@/components/ScreenLoader";
import { toast } from "sonner";
import AuthLayout from "@/components/AuthLayout";
import { SupportIcon } from "@/icons/BackIcon";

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

const Login = () => {
  const router = useRouter();
  const [showText, setShowText] = useState(false);

  const { data: support, isPending: supportPending } = useGetSupport();

  const form = useForm<SigninFormValues>({
    defaultValues: { user_name: "", password: "" },
    mode: "all",
    resolver: yupResolver(signInSchema),
  });

  const { formState: { errors }, handleSubmit, register, getValues } = form;
  const { mutate: loginWithEmail, isPending } = useEmailSignin();

  const handleSignin = useCallback(
    (values: SigninFormValues) => {
      loginWithEmail(values, {
        onError: (error: any) => {
          toast.error(error?.message);
        },
        onSuccess: (response: any) => {
          if (response?.data?.success === 1) {
            toast.success(response?.data?.message);
            router.push("/user");
          } else {
            toast.success(response?.message);
            router.push(`/2fa-login?username=${getValues("user_name")}`);
          }
        },
      });
    },
    [getValues, loginWithEmail, router]
  );

  useEffect(() => { router.refresh(); }, [router]);

  if (supportPending) return <ScreenLoader />;

  return (
    <AuthLayout title="Sign In" desc="Welcome back — sign in to your account">
      <form className="flex flex-col gap-5" onSubmit={handleSubmit(handleSignin)}>
        {/* Username */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-gray-600">
            Username / Email / Phone
          </label>
          <input
            type="text"
            placeholder="Enter your username, email or phone"
            {...register("user_name")}
            className={inputClass}
          />
          {errors?.user_name && <FieldError msg={errors.user_name.message} />}
        </div>

        {/* Password */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-gray-600">Password</label>
          <div className="relative">
            <input
              type={showText ? "text" : "password"}
              placeholder="Enter your password"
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

        {/* Remember me + Forgot password */}
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 cursor-pointer select-none text-gray-500">
            <input type="checkbox" className="w-4 h-4 rounded border-gray-300 accent-[#164e63]" />
            Remember me
          </label>
          <Link href="/forgotpassword" className="text-[#164e63] font-semibold hover:underline">
            Forgot Password?
          </Link>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isPending}
          className="h-[52px] w-full rounded-xl font-semibold text-sm text-white bg-[#164e63] hover:bg-[#0f3d52] active:scale-[0.99] transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-[#164e63]/20 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {isPending ? <Spinner /> : "Sign In"}
        </button>
      </form>

      <p className="mt-7 text-center text-[15px] text-gray-500">
        No PlanetF account?{" "}
        <Link href="/register" className="text-[#164e63] font-semibold hover:underline">
          Create an Account
        </Link>
      </p>

      <a href={`mailto:${support?.email}`} className="flex flex-col gap-2 items-end mt-8">
        <span className="text-sm text-gray-400">Need help?</span>
        <SupportIcon />
      </a>
    </AuthLayout>
  );
};

export default Login;

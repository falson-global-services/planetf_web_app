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
import Swal from "sweetalert2";
import { useGetSupport } from "@/hooks/queries/useGetSupport";
import { ScreenLoader } from "@/components/ScreenLoader";
import { toast } from "sonner";
import AuthLayout from "@/components/AuthLayout";
import { SupportIcon } from "@/icons/BackIcon";

type Props = {};

interface Support {
  email: string;
}

const Login = (props: Props) => {
  const router = useRouter();
  const [showText, setShowText] = useState(false);

  const { data: support, isPending: supportPending } = useGetSupport();

  const togglePassword = () => {
    setShowText((showText) => !showText);
  };

  const form = useForm<SigninFormValues>({
    defaultValues: {
      user_name: "",
      password: "",
    },
    mode: "all",
    resolver: yupResolver(signInSchema),
  });

  const {
    formState: { errors },
    handleSubmit,
    register,
    getValues,
  } = form;

  const { mutate: loginWithEmail, isPending } = useEmailSignin();

  const handleSignin = useCallback(
    (values: SigninFormValues) => {
      loginWithEmail(values, {
        onError: (error: any) => {
          console.log(error.message);
          toast.error(error?.message);
        },
        onSuccess: (response: any) => {
          if (response?.data?.success === 1) {
            toast.success(response?.data?.message);
            router.push("/user");
          } else {
            toast.success(response?.message);
            Swal.fire({
              icon: "success",
              title: "Success",
              text: response?.message,
            }).then((result) => {
              if (result.isConfirmed) {
                router.push(`/2fa-login?username=${getValues("user_name")}`);
              }
            });
          }
        },
      });
    },
    [getValues, loginWithEmail, router]
  );

  useEffect(() => {
    router.refresh();
  }, [router]);

  if (supportPending) {
    return <ScreenLoader />;
  }

  return (
    <AuthLayout title="Sign In" desc="Sign in your account to continue">
      <div className=" ">
        <form
          className="mt-8 flex flex-col gap-4 "
          onSubmit={handleSubmit(handleSignin)}
        >
          <input
            type="text"
            placeholder="Enter your username or email or phone number"
            {...register("user_name")}
            className="w-full text-sm border-slate-200 px-4 py-3 rounded-md border"
          />
          {errors?.user_name && (
            <div className="text-red-400 text-xs flex items-center gap-1 mt-1">
              <div className="w-3 h-3 rounded-full text-white bg-red-500 flex items-center justify-center">
                !
              </div>
              <p>{errors?.user_name?.message}</p>
            </div>
          )}
          <div className="relative">
            <input
              type={!showText ? "password" : "text"}
              placeholder="Enter Your Password"
              {...register("password")}
              className="w-full text-sm border border-slate-200 px-4 py-3 rounded-md"
            />
            <div className="absolute top-0 right-0 h-full w-14 flex items-center justify-center bg-transparent">
              <button type="button" className="button" onClick={togglePassword}>
                <OpenEyeIcon />
              </button>
            </div>
          </div>
          {errors?.password && (
            <div className="text-red-400 text-xs flex items-center gap-1 mt-1">
              <div className="w-3 h-3 rounded-full text-white bg-red-500 flex items-center justify-center">
                !
              </div>
              <p>{errors?.password?.message}</p>
            </div>
          )}
          <div className="text-xs sm:text-sm flex items-center justify-between">
            <div className="flex items-center gap-2">
              <input type="checkbox" name="" id="" />
              Remember me
            </div>
            <Link href="/forgotpassword">Forgot Password?</Link>
          </div>
          <div className=" mb-4 my-2">
            <button
              type="submit"
              disabled={isPending}
              className="transition duration-200 shadow-sm inline-flex items-center justify-center rounded-md font-medium cursor-pointer focus:ring-4 focus:ring-opacity-50 bg-[#164e63] h-[68px] border border-[#f6d10a] hover:opacity-80  text-white w-full px-4 py-3"
            >
              {isPending ? <Spinner /> : "Sign In"}
            </button>
          </div>
        </form>
        <p className=" my-8 text-center  text-xl font-normal">
          No PlanetF account?{" "}
          <Link href="/register" className="text-[#164e63] font-medium">
            Create an Account
          </Link>
        </p>
      </div>
      <div>
        <a
          href={`mailto:${support?.email}`}
          className="flex flex-col gap-3 items-end my-12"
        >
          <h1 className="text-lg">You need help?</h1>
          <SupportIcon />
        </a>
      </div>
    </AuthLayout>
  );
};

export default Login;

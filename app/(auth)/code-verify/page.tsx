"use client";
import { Spinner } from "@/components/Spinner";
import { VerifyOtpFormValues, VerifyOtpSchema } from "@/models/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useCallback } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import logo from "@/images/planetf-.png";
import authImg from "@/images/planet.jpeg";
import { useCodeVerification } from "@/hooks/auth/useCodeVerification";
import { useUser } from "@/hooks/auth/useUser";
import AuthLayout from "@/components/AuthLayout";

type Props = {};

const CodeVerify = (props: Props) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const user_email = searchParams.get("email");

  const form = useForm<VerifyOtpFormValues>({
    defaultValues: {
      email: "",
      code: "",
    },
    mode: "all",
    resolver: yupResolver(VerifyOtpSchema),
  });

  const { mutate: verifyCode, isPending } = useCodeVerification();

  const { data: user } = useUser();

  const handleCodeVerification = useCallback(
    (values: VerifyOtpFormValues) => {
      const payload = {
        ...values,
        email: `${user_email}`,
      };
      verifyCode(payload, {
        onError: (error: any) => {
          console.log(error.message);
          toast.error(error?.message);
          Swal.fire({
            icon: "error",
            title: "Error",
            text: error.message,
          });
        },
        onSuccess: (response: any) => {
          console.log(response);
          toast.success(response?.message);
          Swal.fire({
            icon: "success",
            title: "Success",
            text: response?.message,
          }).then(() => {
            router.push("/login");
          });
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
      desc="A 6 digit code has been sent to your email"
    >
      <form
        className="mt-8 flex flex-col gap-4 "
        onSubmit={handleSubmit(handleCodeVerification)}
      >
        <input
          type="number"
          placeholder="Enter the code sent to your email"
          {...register("code")}
          className="w-full text-sm border-slate-200 px-4 py-3 rounded-md border"
        />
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
            {isPending ? <Spinner /> : "Verify"}
          </button>
         
        </div>
      </form>
    </AuthLayout>
  );
};

export default CodeVerify;

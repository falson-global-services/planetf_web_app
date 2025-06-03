"use client";
import { Spinner } from "@/components/Spinner";
import { useVerifyEmail } from "@/hooks/auth/useVerifyEmail";
import { VerifyEmailFormValues, VerifyEmailSchema } from "@/models/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter } from "next/navigation";
import React, { useCallback } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import AuthLayout from "@/components/AuthLayout";

type Props = {};

const EmailVerify = (props: Props) => {
  const router = useRouter();
  const form = useForm<VerifyEmailFormValues>({
    defaultValues: {
      email: "",
    },
    mode: "all",
    resolver: yupResolver(VerifyEmailSchema),
  });

  const {
    formState: { errors },
    handleSubmit,
    register,
    getValues,
  } = form;

  const { mutate: verifyEmail, isPending } = useVerifyEmail();

  const handleEmailVerification = useCallback(
    (values: VerifyEmailFormValues) => {
      verifyEmail(values, {
        onError: (error: any) => {
          console.log(error, "why_error");
          toast.success(error?.message);
          Swal.fire({
            icon: "error",
            title: "Error",
            text: error.message,
          });
        },
        onSuccess: (response: any) => {
          console.log(response, "verify_res");
          if (response?.success === true) {
            toast.success(response?.message);
            Swal.fire({
              icon: "success",
              title: "Success",
              text: response?.message,
            }).then((result) => {
              if (result.isConfirmed) {
                router.push(`/code-verify?email=${getValues("email")}`);
              }
            });
          } else {
            toast.error(response?.message);
          }
        },
      });
    },
    [verifyEmail, router, getValues]
  );

  return (
    <AuthLayout
      title=" Email Verification"
      desc="Verify Your email to create your account"
    >
      <form
        className="mt-8 flex flex-col gap-4 "
        onSubmit={handleSubmit(handleEmailVerification)}
      >
        <input
          type="text"
          placeholder="Enter your registered email address"
          {...register("email")}
          className="w-full text-sm border-slate-200 px-4 py-3 rounded-md border"
        />
        {errors?.email && (
          <div className="text-red-400 text-xs flex items-center gap-1 mt-1">
            <div className="w-3 h-3 rounded-full text-white bg-red-500 flex items-center justify-center">
              !
            </div>
            <p>{errors?.email?.message}</p>
          </div>
        )}
        <div className="flex items-center gap-3 mb-4 my-2">
          <button
            type="submit"
            disabled={isPending}
            className="transition duration-200 shadow-sm inline-flex items-center justify-center rounded-md font-medium cursor-pointer focus:ring-4 focus:ring-opacity-50 bg-[#164e63] border border-[#164e63] hover:opacity-80  text-white w-full px-4 py-3"
          >
            {isPending ? <Spinner /> : "Submit"}
          </button>
        </div>
      </form>
    </AuthLayout>
  );
};

export default EmailVerify;

"use client";
import { Spinner } from "@/components/Spinner";
import { VerifyOtpFormValues, VerifyOtpSchema } from "@/models/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { useCodeVerification } from "@/hooks/auth/useCodeVerification";
import { useUser } from "@/hooks/auth/useUser";
import AuthLayout from "@/components/AuthLayout";
import OTPInput from "react-otp-input";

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
    setValue,
    watch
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
        <div className="w-full my-7">
          <OTPInput
            value={watch("code") || ""} 
            onChange={(val) => {
              setValue("code", val, { shouldValidate: true });

              // Auto-submit when 6 digits are entered
              if (val.length === 6) {
                handleSubmit(handleCodeVerification)();
              }
            }}
            numInputs={6}
            shouldAutoFocus
            renderSeparator={<span></span>}
            inputStyle={`border-[#164E63] text-[#164E63] font-semibold text-[0.8rem] rounded-[6px] border  outline-none sm:!h-[80px] !h-[34px] !w-[34px] sm:!w-[71px]`}
            renderInput={(props) => <input {...props} />}
            containerStyle="flex justify-between w-full  flex-wrap sm:flex-nowrap"
          />

          <div className="flex items-center justify-end">
            <button
              // onClick={handleResendCode}
              // disabled={timeLeft > 0 || sendLoading}
              className=" text-xl mt-2 cursor-pointer flex text-[#164E63]"
            >
              Resend Code:{" "}
            </button>
          </div>
        </div>

        {/* <input
          type="number"
          placeholder="Enter the code sent to your email"
          {...register("code")}
          className="w-full text-sm border-slate-200 px-4 py-3 rounded-md border"
        /> */}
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

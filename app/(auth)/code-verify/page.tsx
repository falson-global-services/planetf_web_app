"use client";
import { Spinner } from "@/components/Spinner";
import { useVerifyEmail } from "@/hooks/auth/useVerifyEmail";
import {
  VerifyEmailFormValues,
  VerifyEmailSchema,
  VerifyOtpFormValues,
  VerifyOtpSchema,
} from "@/models/auth";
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

type Props = {};

const CodeVerify = (props: Props) => {
  const router = useRouter();
  const searchParams = useSearchParams()
  const user_email = searchParams.get("email")

  console.log(user_email, "gdygy");
  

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
    <div className="bg-[#164e63] lg:bg-transparent h-screen flex justify-center items-center ">
      <div className="bg-[url(/eeee.svg)] bg-no-repeat bg-contain overflow-x-hidden hidden lg:block h-screen flex-1 relative ">
        <div className="h-[50%] my-4 flex w-1/2 flex-col justify-between items-center ">
          <div className="flex items-center gap-2">
            <Image src={logo} alt="" width={50} height={50} />
            <span className="text-white text-lg">PlanetF</span>
          </div>
          <div className="max-w-[296px] h-[205px]  ml-20">
            <Image
              src={authImg}
              alt=""
              width={400}
              height={400}
              objectFit="cover"
            />
            <h1 className="text-4xl mt-10 font-medium text-white leading-tight whitespace-nowrap">
              A few more clicks to
              <br />
              verify Your Email
            </h1>
            <p className="mt-5 text-white text-lg text-opacity-70 whitespace-nowrap">
              Conveniently settle your bills, from anywhere you are
            </p>
          </div>
        </div>
      </div>
      <div className="bg-white shadow-lg rounded-md mx-auto my-auto w-[90%] sm:w-[60%] sm:px-8 lg:flex-1 lg:ml-20 lg:w-auto lg:bg-transparent lg:p-0 lg:shadow-none px-5 py-8">
        <div className="lg:max-w-md">
          <h2 className="text-center text-2xl font-bold xl:text-left xl:text-3xl">
            Code Verification
          </h2>

          <form
            className="mt-8 flex flex-col gap-4 "
            onSubmit={handleSubmit(handleCodeVerification)}
          >
            <input
              type="number"
              placeholder="Code"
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
                {isPending ? <Spinner /> : "Submit"}
              </button>
              <Link
                href="/login"
                className="transition duration-200 shadow-sm inline-flex items-center justify-center rounded-md font-medium cursor-pointer focus:ring-4 focus:ring-opacity-50 bg-transparent  border border-[#e2e8f0] hover:bg-slate-100  text-slate-500 w-full px-4 py-3"
              >
                Back
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CodeVerify;

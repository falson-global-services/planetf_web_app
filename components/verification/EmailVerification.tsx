"use client";

import Image from "next/image";
import React, { useCallback } from "react";
import authImg from "@/images/planet.jpeg";
import logo from "@/images/planetf-.png";
import { useForm } from "react-hook-form";
import { VerifyEmailFormValues, VerifyEmailSchema } from "@/models/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import { Spinner } from "../Spinner";
import Link from "next/link";
import { useVerifyEmail } from "@/hooks/auth/useVerifyEmail";
import { useUser } from "@/hooks/auth/useUser";

type Props = {};

export const EmailVerification = (props: Props) => {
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
  const { data: user } = useUser();
  console.log(user, "useeee");

  const handleEmailVerification = useCallback(
    (values: VerifyEmailFormValues) => {
      // const payload = {
      //   ...values,
      //   email: user?.user?.email,
      // };
      verifyEmail(values, {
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
            console.log("Email to navigate:", getValues("email"));
          });
          router.push(`/code-verify?email=${encodeURIComponent(getValues("email") ?? "")}`);
        },
      });
    },
    [verifyEmail, router, getValues]
  );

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
              Reset Your Password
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
            Email Verification
          </h2>

          <form
            className="mt-8 flex flex-col gap-4 "
            onSubmit={handleSubmit(handleEmailVerification)}
          >
            <input
              type="text"
              placeholder=""
              {...register("email")}
              // value={user?.user?.email || ""}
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

"use client";

import { Spinner } from "@/components/Spinner";
import { useEmailSignin } from "@/hooks/auth/useEmailSignin";
import { useRequestPasswordReset } from "@/hooks/auth/useRequestPasswordReset";
import {
  ChangePasswordFormValues,
  ForgotPasswordFormOneValues,
  SigninFormValues,
  changePasswordSchema,
  forgotPasswordSchemaOne,
  signInSchema,
} from "@/models/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import logo from "@/images/planetf-.png";
import authImg from "@/images/planet.jpeg";
import Swal from "sweetalert2";
import { OpenEyeIcon } from "@/icons/CloseEye";
import { useChangePassword } from "@/hooks/auth/useChangePassword";

type Props = {};

const ResetPassword = (props: Props) => {
  const router = useRouter();
  const [showText, setShowText] = useState(false);
  const [showConfirmText, setShowConfirmText] = useState(false);

  const togglePassword = () => {
    setShowText((showText) => !showText);
  };

  const toggleConfirmPassword = () => {
    setShowConfirmText((showConfirmText) => !showConfirmText);
  };

  const form = useForm<ChangePasswordFormValues>({
    defaultValues: {
      o_password: "",
      n_password: "",
      confirmPassword: "",
      email: "",
    },
    mode: "all",
    resolver: yupResolver(changePasswordSchema),
  });

  const { mutate: changePassword, isPending } = useChangePassword();

  const handleChangePassword = useCallback(
    (values: ChangePasswordFormValues) => {
      changePassword(values, {
        onError: (error: unknown) => {
          if (error instanceof Error) {
            console.log(error?.message);
            toast.error(error?.message);
            Swal.fire({
              icon: "error",
              title: "Error",
              text: error.message,
            });
          }
        },
        onSuccess: (response: any) => {
          console.log(response?.data);
          toast.success(response?.data?.message);
          Swal.fire({
            icon: "success",
            title: "Success",
            text: response?.data?.message,
          });
          router.push("/login");
        },
      });
    },
    [changePassword, router]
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
            Reset Password
          </h2>
          <form
            onSubmit={handleSubmit(handleChangePassword)}
            className="mt-8 flex flex-col gap-4 "
          >
            <div className="flex flex-col">
              <label className="block text-sm font-medium leading-6 text-gray-900 mb-2">
                Email
              </label>
              <input
                type="email"
                placeholder="Email"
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
            </div>
            <div className="flex flex-col">
              <label className="block text-sm font-medium leading-6 text-gray-900 mb-2">
                Enter Current Password
              </label>
              <div className="relative">
                <input
                  type={!showText ? "password" : "text"}
                  placeholder="Password sent to your email"
                  {...register("o_password")}
                  className="w-full text-sm border border-slate-200 px-4 py-3 rounded-md"
                />
                <div className="absolute top-0 right-0 h-full w-14 flex items-center justify-center bg-transparent">
                  <button
                    type="button"
                    className="button"
                    onClick={togglePassword}
                  >
                    <OpenEyeIcon />
                  </button>
                </div>
              </div>

              {errors?.o_password && (
                <div className="text-red-400 text-xs flex items-center gap-1 mt-1">
                  <div className="w-3 h-3 rounded-full text-white bg-red-500 flex items-center justify-center">
                    !
                  </div>
                  <p>{errors?.o_password?.message}</p>
                </div>
              )}
            </div>
            <div className="flex flex-col">
              <label className="block text-sm font-medium leading-6 text-gray-900 mb-2">
                Enter New Password
              </label>
              <div className="relative">
                <input
                  type={!showText ? "password" : "text"}
                  placeholder="New Password"
                  {...register("n_password")}
                  className="w-full text-sm border border-slate-200 px-4 py-3 rounded-md"
                />
                <div className="absolute top-0 right-0 h-full w-14 flex items-center justify-center bg-transparent">
                  <button
                    type="button"
                    className="button"
                    onClick={togglePassword}
                  >
                    <OpenEyeIcon />
                  </button>
                </div>
              </div>

              {errors?.n_password && (
                <div className="text-red-400 text-xs flex items-center gap-1 mt-1">
                  <div className="w-3 h-3 rounded-full text-white bg-red-500 flex items-center justify-center">
                    !
                  </div>
                  <p>{errors?.n_password?.message}</p>
                </div>
              )}
            </div>
            <div className="flex flex-col">
              <label className="block text-sm font-medium leading-6 text-gray-900 mb-2">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  type={!showText ? "password" : "text"}
                  placeholder="Confirm Password"
                  {...register("confirmPassword")}
                  className="w-full text-sm border border-slate-200 px-4 py-3 rounded-md"
                />
                <div className="absolute top-0 right-0 h-full w-14 flex items-center justify-center bg-transparent">
                  <button
                    type="button"
                    className="button"
                    onClick={togglePassword}
                  >
                    <OpenEyeIcon />
                  </button>
                </div>
              </div>

              {errors?.confirmPassword && (
                <div className="text-red-400 text-xs flex items-center gap-1 mt-1">
                  <div className="w-3 h-3 rounded-full text-white bg-red-500 flex items-center justify-center">
                    !
                  </div>
                  <p>{errors?.confirmPassword?.message}</p>
                </div>
              )}
            </div>
            <button
              type="submit"
              disabled={isPending}
              className="transition duration-200 shadow-sm inline-flex items-center justify-center rounded-md font-medium cursor-pointer focus:ring-4 focus:ring-opacity-50 bg-[#164e63] border border-[#164e63] hover:opacity-80  text-white w-full px-4 py-3"
            >
              {isPending ? <Spinner /> : "Change"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;

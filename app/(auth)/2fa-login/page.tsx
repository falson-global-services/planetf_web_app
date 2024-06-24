"use client";

import { Spinner } from "@/components/Spinner";
import { useEmailSignin } from "@/hooks/auth/useEmailSignin";
import { OpenEyeIcon } from "@/icons/CloseEye";
import {
  CodeSigninFormValues,
  SigninFormValues,
  codeSignInSchema,
  signInSchema,
} from "@/models/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import logo from "@/images/planetf-.png";
import authImg from "@/images/planet.jpeg";
import axios from "axios";
import { BASE_URL } from "@/utils/baseUrl";
import Swal from "sweetalert2";
import axiosInstance from "@/lib/axios";
import { useCodeSignin } from "@/hooks/auth/useCodeSignin";

type Props = {};

interface Support {
  email: string;
}

const TwoFALogin = (props: Props) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const username = searchParams.get("username");
  const [showText, setShowText] = useState(false);
  const [support, setSupport] = useState<Support>({ email: "" });

  useEffect(() => {
    const fetchSuport = async () => {
      const response = await axios.get(`${BASE_URL}/support`);

      if (response?.data?.success === 1) {
        setSupport(response?.data?.data);
      } else {
        throw new Error(response?.data?.message);
      }
    };
    fetchSuport();
  }, []);

  const togglePassword = () => {
    setShowText((showText) => !showText);
  };

  const form = useForm<CodeSigninFormValues>({
    defaultValues: {
      user_name: "",
      code: "",
    },
    mode: "all",
    resolver: yupResolver(codeSignInSchema),
  });

  const { mutate: loginWithCode, isPending } = useCodeSignin();

  const handleSignin = useCallback(
    (values: CodeSigninFormValues) => {
      loginWithCode(
        { ...values, user_name: `${username}` },
        {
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
            console.log(response?.data);
            toast.success(response?.data?.message);
            Swal.fire({
              icon: "success",
              title: "Success",
              text: response?.message,
            }).then((result) => {
              if (result.isConfirmed) {
                window.location.href = "/user";
              }
            });
          },
        }
      );
    },
    [loginWithCode, username]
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
          <div className="max-w-[350px] h-[205px]  ml-20">
            <Image
              src={authImg}
              alt=""
              width={800}
              height={400}
              objectFit="cover"
            />
            <h1 className="text-4xl mt-10 font-medium text-white leading-tight whitespace-nowrap">
              A few more clicks to
              <br />
              sign in to your account.
            </h1>
            <p className="mt-5 text-white text-lg text-opacity-70 whitespace-nowrap">
              Conveniently settle your bills, from anywhere you are
            </p>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-10 w-[90%] sm:w-[60%]">
        <div className="flex items-center gap-2 mx-auto lg:hidden">
          <Image src={logo} alt="" width={50} height={50} />
          <span className="text-white text-2xl font-bold">PlanetF</span>
        </div>
        <div className="bg-white shadow-lg rounded-md mx-auto my-auto  sm:px-8 lg:flex-1 lg:ml-20 lg:w-auto lg:bg-transparent lg:p-0 lg:shadow-none px-5 py-8">
          <div className="lg:max-w-md">
            <div className="flex flex-col gap-2">
              <h2 className="text-center text-2xl font-bold xl:text-left xl:text-3xl">
                Sign In
              </h2>
              <h2 className="text-center  text-base font-medium xl:text-left ">
                Enter the 2FA code sent to your email
              </h2>
            </div>

            <form
              className="mt-8 flex flex-col gap-4 "
              onSubmit={handleSubmit(handleSignin)}
            >
              {/* <input
                type="text"
                placeholder="Enter your username "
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
              )} */}
              <input
                type="text"
                placeholder="Enter your code"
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
                  className="transition duration-200 shadow-sm inline-flex items-center justify-center rounded-md font-medium cursor-pointer focus:ring-4 focus:ring-opacity-50 bg-[#164e63] border border-[#f6d10a] hover:opacity-80  text-white w-full px-4 py-3"
                >
                  {isPending ? <Spinner /> : "Login"}
                </button>
                <Link
                  href="/login"
                  className="hidden transition duration-200 shadow-sm sm:inline-flex items-center justify-center rounded-md font-medium cursor-pointer focus:ring-4 focus:ring-opacity-50 bg-transparent  border border-[#e2e8f0] hover:bg-slate-100  text-slate-500 w-full px-4 py-3"
                >
                  Back
                </Link>
                {/* <div className="hidden md:block whitespace-nowrap text-[#164e63]">
                  <a href={`mailto:${support?.email}`}>Need Support?</a>
                </div> */}
              </div>
            </form>
            {/* <p className="md:hidden mt-3 text-center lg:text-left lg:whitespace-nowrap text-slate-600 text-base">
              New to PlanetF?
              <Link href="/register" className="text-[#164e63] font-bold ml-1">
                Create an Account
              </Link>
            </p> */}
            <p className="hidden md:block mt-10 text-center lg:text-left lg:whitespace-nowrap text-slate-600 text-base">
              By signin in, you agree to our{" "}
              <Link href="/terms" className="text-[#164e63]">
                Terms and Conditions & Privacy Policy
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TwoFALogin;

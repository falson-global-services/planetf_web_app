"use client";

import { Spinner } from "@/components/Spinner";
import { useEmailSignin } from "@/hooks/auth/useEmailSignin";
import { OpenEyeIcon } from "@/icons/CloseEye";
import { SigninFormValues, signInSchema } from "@/models/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import logo from "@/images/planetf-.png";
import authImg from "@/images/planet.jpeg";
import axios from "axios";
import { BASE_URL } from "@/utils/baseUrl";
import Swal from "sweetalert2";
import axiosInstance from "@/lib/axios";
import { useGetSupport } from "@/hooks/queries/useGetSupport";
import { ScreenLoader } from "@/components/ScreenLoader";

type Props = {};

interface Support {
  email: string;
}

const Login = (props: Props) => {
  const router = useRouter();
  const [showText, setShowText] = useState(false);

  const { data: support, isPending: supportPending  } = useGetSupport();

  console.log(support);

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
          Swal.fire({
            icon: "error",
            title: "Error",
            text: error.message,
          });
        },
        onSuccess: (response: any) => {
          console.log(response, "resrta");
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
    <div className="bg-[#164e63] lg:bg-transparent min-h-screen flex justify-center items-center ">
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
            <h2 className="text-center text-2xl font-bold xl:text-left xl:text-3xl">
              Sign In
            </h2>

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
                  <button
                    type="button"
                    className="button"
                    onClick={togglePassword}
                  >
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
              <div className="flex items-center gap-3 mb-4 my-2">
                <button
                  type="submit"
                  disabled={isPending}
                  className="transition duration-200 shadow-sm inline-flex items-center justify-center rounded-md font-medium cursor-pointer focus:ring-4 focus:ring-opacity-50 bg-[#164e63] border border-[#f6d10a] hover:opacity-80  text-white w-full px-4 py-3"
                >
                  {isPending ? <Spinner /> : "Login"}
                </button>
                <Link
                  href="/register"
                  className="hidden transition duration-200 shadow-sm sm:inline-flex items-center justify-center rounded-md font-medium cursor-pointer focus:ring-4 focus:ring-opacity-50 bg-transparent  border border-[#e2e8f0] hover:bg-slate-100  text-slate-500 w-full px-4 py-3"
                >
                  Register
                </Link>
                <div className="hidden md:block whitespace-nowrap text-[#164e63]">
                  <a href={`mailto:${support?.email}`}>Need Support?</a>
                </div>
              </div>
            </form>
            <p className="md:hidden mt-3 text-center lg:text-left lg:whitespace-nowrap text-slate-600 text-base">
              New to PlanetF?
              <Link href="/register" className="text-[#164e63] font-bold ml-1">
                Create an Account
              </Link>
            </p>
            <p className="hidden md:block mt-10 text-center lg:text-left lg:whitespace-nowrap text-slate-600 text-base">
              By signin in, you agree to our{" "}
              <Link href="/terms" className="text-[#164e63]">
                Terms and Conditions & Privacy Policy
              </Link>
            </p>
          </div>
        </div>
        <div className=" flex items-center gap-3 mx-auto lg:mx-20 lg:w-full lg:max-w-md  pb-3">
          <Link
            href="/"
            className="bg-[#f6d10a] w-fit md:w-full px-3 py-2 rounded-lg duration-300 border flex items-center  justify-center text-[#164e63] text-sm font-medium"
          >
            PlanetF.ng
          </Link>
          <Link
            href={`mailto:${support?.email}`}
            className="text-[#f6d10a] w-fit md:w-full px-3 py-2 rounded-lg duration-300 border flex items-center  justify-center bg-[#164e63] text-sm font-medium"
          >
            Support
          </Link>
          <Link
            href="/user/documentation"
            className="text-black w-fit md:w-full px-3 py-2 rounded-lg duration-300 border border-[#f6d10a] flex items-center  justify-center bg-white text-sm font-medium"
          >
            Documentation
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;

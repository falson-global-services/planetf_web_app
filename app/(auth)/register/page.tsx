"use client";

import { Spinner } from "@/components/Spinner";
import { useSignup } from "@/hooks/auth/useSignUp";
import {
  AddReferalFormValues,
  SignUpFormValues,
  addReferalSchema,
  signUpSchema,
} from "@/models/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { OpenEyeIcon } from "@/icons/CloseEye";
import axios from "axios";
import { BASE_URL } from "@/utils/baseUrl";
import Swal from "sweetalert2";
import AuthLayout from "@/components/AuthLayout";
import { SupportIcon } from "@/icons/BackIcon";

export interface Support {
  email: string;
}

const Register = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [showText, setShowText] = useState(false);
  const [showConfirmText, setShowConfirmText] = useState(false);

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

  const toggleConfirmPassword = () => {
    setShowConfirmText((showConfirmText) => !showConfirmText);
  };

  const form = useForm<SignUpFormValues>({
    defaultValues: {
      user_name: "",
      phoneno: "",
      email: "",
      password: "",
      confirmPassword: "",
      referral: "",
      full_name: "",
    },
    mode: "all",
    resolver: yupResolver(signUpSchema),
  });

  const referalForm = useForm<AddReferalFormValues>({
    defaultValues: {
      referral: "",
    },
    mode: "all",
    resolver: yupResolver(addReferalSchema),
  });

  const { mutate: signUpUser, isPending } = useSignup();

  const handleSignUp = useCallback(
    (values: SignUpFormValues) => {
      signUpUser(values, {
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
          if (response?.data?.success === 1) {
            // toast.success(response?.data?.message);
            Swal.fire({
              icon: "success",
              title: "Success",
              text: response?.data?.message,
            }).then(() => {
              router.push("/email-verify");
            });
          } else {
            toast.error(response?.data?.message);
          }
        },
      });
    },
    [router, signUpUser]
  );

  const {
    formState: { errors, isValid },
    handleSubmit,
    register,
    setValue,
  } = form;

  useEffect(() => {
    const referralCode = searchParams.get("referral") || "";
    if (referralCode) {
      setValue("referral", referralCode);
    }
  }, [searchParams, setValue]);

  return (
    <AuthLayout
      title="Register here!"
      desc="Complete form to create your account"
    >
      <form
        className="mt-8 flex flex-col gap-4 "
        onSubmit={handleSubmit(handleSignUp)}
      >
        <input
          type="text"
          placeholder="FullName"
          {...register("full_name")}
          onBlur={(e) => {
            const trimmedValue = e.target.value.trim();
            setValue("full_name", trimmedValue);
          }}
          className="w-full text-sm border-slate-200 px-4 py-3 rounded-md border"
        />
        {errors?.full_name && (
          <div className="text-red-400 text-xs flex items-center gap-1 mt-1">
            <div className="w-3 h-3 rounded-full text-white bg-red-500 flex items-center justify-center">
              !
            </div>
            <p>{errors?.full_name?.message}</p>
          </div>
        )}
        <input
          type="text"
          placeholder="UserName"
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
        <input
          type="text"
          placeholder="Phone Number"
          {...register("phoneno")}
          className="w-full text-sm border-slate-200 px-4 py-3 rounded-md border"
          onKeyPress={(event) => {
            const isValidInput = /^\d+$/.test(event.key);
            if (!isValidInput) {
              event.preventDefault();
            }
          }}
          onKeyUp={(event) => {
            const target = event.target as HTMLInputElement; // Cast event target to HTMLInputElement
            const phoneNumber = target.value; // Access the value property
            // Check if phone number has reached desired length (11 digits)
            if (phoneNumber.length === 11) {
              // Blur the input field to make it lose focus
              target.blur();
            }
          }}
        />

        {errors?.phoneno && (
          <div className="text-red-400 text-xs flex items-center gap-1 mt-1">
            <div className="w-3 h-3 rounded-full text-white bg-red-500 flex items-center justify-center">
              !
            </div>
            <p>{errors?.phoneno?.message}</p>
          </div>
        )}
        <div className="relative">
          <input
            type={!showText ? "password" : "text"}
            placeholder="Password"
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

        <div className="relative">
          <input
            type={!showConfirmText ? "password" : "text"}
            placeholder="Password Confirmation"
            {...register("confirmPassword")}
            className="w-full text-sm border border-slate-200 px-4 py-3 rounded-md"
          />
          <div className="absolute top-0 right-0 h-full w-14 flex items-center justify-center bg-transparent">
            <button
              type="button"
              className="button"
              onClick={toggleConfirmPassword}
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
        <input
          type="text"
          placeholder="Referal (optional)"
          {...register("referral")}
          className="w-full text-sm border border-slate-200 px-4 py-3 rounded-md"
        />

        {/* {errors?.agreeTerms && (
          <div className="text-red-400 text-xs flex items-center gap-1 mt-1">
            <div className="w-3 h-3 rounded-full text-white bg-red-500 flex items-center justify-center">
              !
            </div>
            <p>{errors?.agreeTerms?.message}</p>
          </div>
        )} */}

        <div className=" mb-4 my-2">
          <button
            type="submit"
            disabled={isPending || !isValid}
            className={`transition duration-200 shadow-sm inline-flex items-center justify-center rounded-md font-medium cursor-pointer focus:ring-4 focus:ring-opacity-50 bg-[#164e63] border border-[#164e63] hover:opacity-80  text-white w-full px-4 py-3 ${
              isPending || (!isValid && "opacity-70 !cursor-not-allowed ")
            }`}
          >
            {isPending ? <Spinner /> : "Create Your Account"}
          </button>
        </div>
      </form>
      <a href={`mailto:${support?.email}`} className="flex flex-col gap-3 items-end my-12">
        <h1 className="text-lg">You need help?</h1>
        <SupportIcon />
      </a>
    </AuthLayout>
  );
};

export default Register;

"use client";

import { CustomTitle } from "@/components/Form/CustomTitle";
import { Spinner } from "@/components/Spinner";
import { useChangePassword } from "@/hooks/auth/useChangePassword";
import { useChangePin } from "@/hooks/auth/useChangePin";
import { useUser } from "@/hooks/auth/useUser";
import { OpenEyeIcon } from "@/icons/CloseEye";
import {
  ChangePasswordFormValues,
  changePasswordSchema,
  changePinSchema,
  signUpSchema,
} from "@/models/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter } from "next/navigation";
import React, { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { showAlert } from "@/hooks/showAlert";

type Props = {};

const ChangePassword = (props: Props) => {
  const router = useRouter();
  const { data: user } = useUser();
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

  const {
    formState: { errors },
    handleSubmit,
    register,
  } = form;

  const { mutate: changePassword, isPending } = useChangePassword();

  const handleChangePassword = useCallback(
    (values: ChangePasswordFormValues) => {
      const payload = {
        ...values,
        email: `${user?.user?.email}`,
      };

      changePassword(payload, {
        onError: (error: unknown) => {
          if (error instanceof Error) {
            console.log(error?.message);
            toast.error(error?.message);
            showAlert({
              icon: "error",
              title: "Error",
              text: error.message,
            });
          }
        },
        onSuccess: (response: any) => {
          console.log(response?.data);
          toast.success(response?.data?.message);
          showAlert({
            icon: "success",
            title: "Success",
            text: response?.data?.message,
          });
          router.push("/login");
        },
      });
    },
    [changePassword, router, user?.user?.email]
  );

  return (
    <div className="flex flex-col gap-16">
      <CustomTitle
        title="Change Password"
        desc="Fill out the form below correctly to change your security outside the app. minimum of 6 characters for your new password"
      />
      <form
        onSubmit={handleSubmit(handleChangePassword)}
        className="flex flex-col gap-4 w-full md:w-[40%] pb-10 "
      >
        <div className="flex flex-col">
          <label className="block text-sm font-medium leading-6 text-gray-900 mb-2">
            Enter Current Password
          </label>
          <div className="relative">
            <input
              type={!showText ? "password" : "text"}
              placeholder="Current Password"
              {...register("o_password")}
              className="w-full text-sm border border-slate-200 px-4 py-3 rounded-md"
            />
            <div className="absolute top-0 right-0 h-full w-14 flex items-center justify-center bg-transparent">
              <button type="button" className="button" onClick={togglePassword}>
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
              <button type="button" className="button" onClick={togglePassword}>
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
              <button type="button" className="button" onClick={togglePassword}>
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
  );
};

export default ChangePassword;

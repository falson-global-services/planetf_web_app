"use client";
import CustomCard from "@/components/CustomCard";
import { EmailDealsSetting } from "@/components/emailDeals/EmailDealsSetting";
import { ScreenLoader } from "@/components/ScreenLoader";
import { useUser } from "@/hooks/auth/useUser";
import { TbEdit } from "react-icons/tb";
import { Switch } from "@/components/ui/switch";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import axios, { AxiosError, AxiosResponse } from "axios";
import { toast } from "react-toastify";
import { useToken } from "@/hooks/auth/useToken";
import Swal from "sweetalert2";
import { BASE_URL } from "@/utils/baseUrl";

type Props = {};

interface ApiResponseType {
  token: string;
  message: string | undefined;
  success: number | undefined;
  data: any;
}

const Settings = (props: Props) => {
  const { token } = useToken();
  const { data: user, refetch } = useUser();
  const [isTwoFaEnabled, setIsTwoFaEnabled] = useState(false);
  const [isTransactionPinEnabled, setIsTransactionPinEnabled] = useState(false);

  useEffect(() => {
    if (user && user.user && typeof user.user.twofa === "number") {
      setIsTwoFaEnabled(user.user.twofa === 1);
    }
  }, [user]);

  useEffect(() => {
    if (user && user.user && typeof user.user.pin_enabled === "number") {
      setIsTransactionPinEnabled(user.user.pin_enabled === 1);
    }
  }, [user]);

  const handleSwitchChange = async () => {
    setIsTwoFaEnabled((prev) => !prev);

    try {
      const response: AxiosResponse<ApiResponseType> = await axios.post(
        `${process.env.NEXT_PUBLIC_PLANETF_API_V3}/securitySettings`,
        {
          twofa: isTwoFaEnabled ? 0 : 1,
          new_device_otp: 0,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response?.data?.success === 1) {
        toast.success(response?.data?.message);
        Swal.fire({
          icon: "success",
          title: "Success",
          text: response?.data?.message,
        });
        refetch();
      } else {
        toast.error(response?.data?.message);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: response?.data?.message,
        });
      }
    } catch (error: unknown) {
      if (error instanceof AxiosError) {
        toast.error(error?.response?.data?.error?.message);
      } else if (error instanceof Error) {
        throw error;
      } else throw new Error("Error occurred while logging in");
    }
  };

  const handleEnablePin = async () => {
    const newPinStatus = !isTransactionPinEnabled;
    setIsTransactionPinEnabled(newPinStatus);

    try {
      const response: AxiosResponse<ApiResponseType> = await axios.get(
        `${BASE_URL}/toggle-pin`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response?.data?.success === 1) {
        toast.success(response?.data?.message);
        refetch();

        if (newPinStatus) {
          Swal.fire({
            icon: "info",
            title: "Default Transaction PIN",
            html: `
              <p>Your default transaction PIN is:</p>
              <strong class="text-lg">${user.user?.pin}</strong>
              <p>Please change it for better security.</p>
            `,
            confirmButtonText: "OK",
          });
        }
        // Swal.fire({
        //   icon: "success",
        //   title: "Success",
        //   text: response?.data?.message,
        // });
      } else {
        toast.error(response?.data?.message);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: response?.data?.message,
        });
      }
    } catch (error: unknown) {
      if (error instanceof AxiosError) {
        toast.error(error?.response?.data?.error?.message);
      } else if (error instanceof Error) {
        throw error;
      } else throw new Error("Error occurred while logging in");
    }
  };

  return (
    <main className="flex flex-col gap-8 min-h-screen pb-12 ">
      <div className="grid md:grid-cols-2 gap-5">
        <CustomCard hover className="bg-[#FDFDFD] !text-[#000000CC]  md:px-8 ">
          <div className=" flex gap-3 sm:gap-0  sm:items-center justify-between">
            <p className="text-base sm:text-3xl font-semibold capitalize text-left sm:text-right">
              Enable Transaction Pin
            </p>
            <h4
              // href={"/user/settings/enable-transaction-pin"}
              className="text-base sm:text-2xl font-bold sm:text-right"
            >
              <div className="flex items-center space-x-2">
                <Switch
                  id="tpin-switch"
                  checked={isTransactionPinEnabled}
                  onClick={handleEnablePin}
                />
              </div>
            </h4>
          </div>
        </CustomCard>
        <CustomCard hover className="bg-[#FDFDFD] !text-[#000000CC]  md:px-8 ">
          <div className=" flex gap-3 sm:gap-0  sm:items-center justify-between">
            <p className="text-base sm:text-3xl font-semibold capitalize text-left sm:text-right">
              Change Password
            </p>
            <Link
              href={"/user/settings/change-password"}
              className="text-base sm:text-2xl font-bold sm:text-right"
            >
              <TbEdit size={30} />
            </Link>
          </div>
        </CustomCard>
        <CustomCard hover className="bg-[#FDFDFD] !text-[#000000CC]  md:px-8 ">
          <div className=" flex gap-3 sm:gap-0  sm:items-center justify-between">
            <p className="text-base sm:text-3xl font-semibold capitalize text-left sm:text-right">
            Forget Transaction Pin?
            </p>
            <Link
              href={"/user/settings/reset-transaction-pin"}
              className="text-base sm:text-2xl font-bold sm:text-right"
            >
              <TbEdit size={30} />
            </Link>
          </div>
        </CustomCard>
        <CustomCard hover className="bg-[#FDFDFD] !text-[#000000CC]  md:px-8 ">
          <div className=" flex gap-3 sm:gap-0  sm:items-center justify-between">
            <p className="text-base sm:text-3xl font-semibold capitalize text-left sm:text-right">
              Change Transaction Pin
            </p>
            <Link
              href={"/user/settings/change-transaction-pin"}
              className="text-base sm:text-2xl font-bold sm:text-right"
            >
              <TbEdit size={30} />
            </Link>
          </div>
        </CustomCard>
        <CustomCard hover className="bg-[#FDFDFD] !text-[#000000CC]  md:px-8 ">
          <div className=" flex gap-3 sm:gap-0  sm:items-center justify-between">
            <p className="text-base sm:text-3xl font-semibold capitalize text-left sm:text-right">
              2FA Security
            </p>
            <h4 className="text-base sm:text-2xl font-bold sm:text-right">
              <div className="flex items-center space-x-2">
                <Switch
                  id="twoFa-switch"
                  checked={isTwoFaEnabled}
                  onClick={handleSwitchChange}
                />
              </div>
            </h4>
          </div>
        </CustomCard>
        <EmailDealsSetting />
      </div>
    </main>
  );
};

export default Settings;

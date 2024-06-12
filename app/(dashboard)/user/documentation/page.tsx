"use client";
import CustomButton from "@/components/Form/CustomButton";
import MovingBanner from "@/components/MovingBanner";
import { useUser } from "@/hooks/auth/useUser";
import { CopyIcon } from "@/icons/ReferIcons";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import React from "react";
import CopyToClipboard from "react-copy-to-clipboard";
import Swal from "sweetalert2";

type Props = {};

const Documentation = (props: Props) => {
  const { data: user, refetch } = useUser();

  const handleGenerateAPIKey = () => {
    Swal.fire({
      icon: "info",
      title: "You must become a Reseller before generating an API key.",
      html: "Please upgrade to a Reseller and return to generate your API key once approved.<br><br>Thank You.",
      confirmButtonText: "Upgrade to reseller",
      confirmButtonColor: "#3085d6",
      preConfirm: () => {
        window.location.href = "/user/upgrade";
      },
      showCancelButton: true,
      cancelButtonText: "Cancel",
      reverseButtons: true,
    });
  };

  return (
    <div className="flex flex-col gap-12">
      <a
        href={`https://documenter.getpostman.com/view/9781740/UzXKWymx`}
        target="_blank"
        className="shadow-lg py-8 px-5 rounded-xl my-5 bg-[#2d5f72] text-white  text-base font-semibold flex items-center justify-between"
      >
        <span>API Documentaion Page</span>
        <ArrowRight />
      </a>
      {!user?.user?.api_key || user?.user?.api_key.trim() === "" ? (
        <>
          <span>
            You have not generated an API KEY yet, Generate api key below
          </span>
          <div className="flex md:justify-end">
            <CustomButton
              onClick={handleGenerateAPIKey}
              className="md:!w-fit py-8 px-5"
            >
              Generate API key
            </CustomButton>
          </div>
        </>
      ) : (
        <>
          <CopyToClipboard
            text={`${user?.user?.api_key}`}
            onCopy={() =>
              Swal.fire({
                icon: "success",
                title: `${user?.user?.api_key} Copied!`,
                showConfirmButton: false,
                timer: 1500,
              })
            }
          >
            <div className="bg-[#2d5f72] rounded-[10px] flex justify-between items-center px-2 sm:px-8 py-5  cursor-pointer">
              <div className="flex flex-col gap-1 text-[#FDFDFD]">
                <p className="text-xs sm:text-sm">Your API Key</p>
                <p className="uppercase text-sm sm:text-xl font-semibold">
                  {user?.user?.api_key}
                </p>
              </div>
              <div className="">
                <CopyIcon />
              </div>
            </div>
          </CopyToClipboard>
        </>
      )}

      <MovingBanner user />
    </div>
  );
};

export default Documentation;

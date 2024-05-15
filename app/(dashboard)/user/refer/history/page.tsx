"use client";

import { useUser } from "@/hooks/auth/useUser";
import { CopyIcon } from "@/icons/ReferIcons";
import React from "react";
import CopyToClipboard from "react-copy-to-clipboard";
import { toast } from "react-toastify";
import { RWebShare } from "react-web-share";
import Swal from "sweetalert2";

type Props = {};

const ReferHistory = (props: Props) => {
  const { data: user, isPending } = useUser();

  return (
    <div>
      <div className="grid grid-cols-2 gap-5 my-10 cursor-pointer">
        <CopyToClipboard
          text={`${user?.user?.user_name}`}
          onCopy={() =>
            Swal.fire({
              icon: "success",
              title: "Copied!",
              showConfirmButton: false,
              timer: 1500,
            })
          }
        >
          <div className="bg-[#2d5f72] rounded-[10px] flex justify-between items-center px-2 sm:px-8 py-2 sm:py-3">
            <div className="flex flex-col gap-1 text-[#FDFDFD]">
              <p className="text-xs sm:text-sm">Your referral code</p>
              <p className="uppercase text-sm sm:text-xl font-semibold">
                {user?.user?.user_name}
              </p>
            </div>
            <div className="">
              <CopyIcon />
            </div>
          </div>
        </CopyToClipboard>

        <RWebShare
          data={{
            title: `Referal Code`,
            url: `${user?.user?.user_name}`,
            text: `Share your referal Code`,
          }}
          onClick={() => toast.success("shared successfully!")}
        >
          <button className="bg-[#2d5f72] w-full  rounded-[10px] px-2 sm:px-8 py-2 sm:py-3  text-white">
            Share
          </button>
        </RWebShare>
      </div>
    </div>
  );
};

export default ReferHistory;

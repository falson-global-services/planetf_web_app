"use client";

import { ScreenLoader } from "@/components/ScreenLoader";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUser } from "@/hooks/auth/useUser";
import { useReferals } from "@/hooks/queries/useReferals";
import { CopyIcon } from "@/icons/ReferIcons";
import Image from "next/image";
import React from "react";
import CopyToClipboard from "react-copy-to-clipboard";
import { toast } from "react-toastify";
import { RWebShare } from "react-web-share";
import Swal from "sweetalert2";
import nodata from "@/images/empty.png";
import avatar from "@/images/avatar.png";
import moment from "moment";

type Props = {};

const ReferHistory = (props: Props) => {
  const { data: user, isPending } = useUser();
  const { data: referals } = useReferals();

  if (isPending) {
    return <ScreenLoader />;
  }

  return (
    <div className="flex flex-col justify-between min-h-[70vh]">
      <div className="min-h-[50vh] overflow-y-auto">
        <div className="flex flex-col gap-5">
          <p className="bg-[#164E63] rounded-t-[10px] py-10 flex items-center justify-center text-white uppercase">
            INVITEES
          </p>
          {referals && referals?.length > 0 ? (
            <div className="grid gap-6">
              {referals?.map((refer: any) => (
                <div key={refer?.id} className="flex items-center gap-8">
                  <Avatar key={refer?.id} className="w-[32px] h-[32px]">
                    <AvatarImage src={refer?.photo} />
                    <AvatarFallback>
                      <Image src={avatar} alt="avatar" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <p>{refer?.user_name}</p>
                    <span className="text-sm ">
                      {moment(refer?.reg_date).format("MMMM Do YYYY")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              <Image
                src={nodata}
                alt=""
                className="w-full h-[400px] object-cover object-top"
              />
              <div className="flex flex-col gap-3 text-center">
                <p className="font-bold text-2xl uppercase">Nothing</p>
                <span className="text-sm">Referal list is empty</span>
              </div>
            </div>
          )}
        </div>
      </div>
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
            title: `Join Now and Earn Rewards!`,
            url: `${window.location.origin}/register?referral=${user?.user?.user_name}`,
            text: `Sign up using my referral code "${user?.user?.user_name}" and start earning rewards!`,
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

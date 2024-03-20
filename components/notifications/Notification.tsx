"use client";
import React, { useState } from "react";
import { CloseIcon } from "@/icons/CloseIcon";
import { useNotififcations } from "@/hooks/queries/useNotifications";
import { ScreenLoader } from "../ScreenLoader";
import Image from "next/image";
import nodata from "@/images/empty.png";
import { useUser } from "@/hooks/auth/useUser";

type Props = {
  close: (value: boolean) => void;
};

const Notification = ({ close }: Props) => {
  const { data: notification, isPending } = useNotififcations();
  const { data: user } = useUser();
  console.log(user);
  const banner = user?.others?.banner;

  return (
    <div className="fixed top-[5%] left-0 w-full h-full flex items-center justify-center z-[999]">
      <div className="lg:w-[45%] md:w-8/12 w-10/12 h-max p-4 bg-white border border-secondary rounded-lg ">
        <header className="flex items-center mb-5 justify-between">
          <h3 className="text-xl font-semibold text-center w-[95%]">
            Notifications
          </h3>
          <button onClick={() => close(false)}>
            <CloseIcon />
          </button>
        </header>
        <hr className="border border-secondary mb-4" />
        <div className="my-5 px-10 space-y-4 min-h-[200px] h-[60vh] overflow-scroll overflow-x-hidden scrollbar-hide">
          {isPending && <ScreenLoader />}
          <div className="w-1/2 mx-auto">
            <Image
              src={`https://softconnet.com.ng/banners/${banner}`}
              alt=""
              width={300}
              height={300}
              className="object-cover "
            />
          </div>
          <div>
            {notification?.length && notification?.length > 0 ? (
              <div>data deyy</div>
            ) : (
              <div className="flex flex-col justify-center ">
                <Image src={nodata} alt="" />
                <div className="flex flex-col gap-2 justify-center text-center">
                  <span className="font-bold text-2xl">
                    You don&apos;t have any Notification
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notification;

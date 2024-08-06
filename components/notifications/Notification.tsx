"use client";
import React, { useState } from "react";
import { CloseIcon } from "@/icons/CloseIcon";
import { useNotififcations } from "@/hooks/queries/useNotifications";
import { ScreenLoader } from "../ScreenLoader";
import Image from "next/image";
import nodata from "@/images/notification.png";
import { useUser } from "@/hooks/auth/useUser";
import { DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import logo from "@/public/planetf-.png";
import moment from "moment";

type Props = {
  openModal?: any;
  onClose?: (value: boolean) => void;
};

const Notification = ({ openModal, onClose }: Props) => {
  const { data: notification, isPending } = useNotififcations();
  const { data: user } = useUser();
  console.log(notification);
  const banner = user?.others?.banner;

  return (
    <>
      {openModal && (
        <DialogContent className="max-w-[80%] lg:max-w-[400px] overflow-y-scroll max-h-[90vh] my-auto scrol">
          <DialogHeader>
            <DialogTitle className="justify-center font-semibold text-3xl flex items-center gap-4 mb-2">
              Notifications
            </DialogTitle>
            <hr className="border border-[#E1DDDDDD]" />
          </DialogHeader>
          <div className="my-5  min-h-[200px] h-[60vh] overflow-scroll overflow-x-hidden scrollbar-hide">
            {isPending && <ScreenLoader />}
            {/* <div className="w-1/2 mx-auto">
              <Image
                src={`https://softconnet.com.ng/banners/${banner}`}
                alt=""
                width={300}
                height={300}
                className="object-cover "
              />
            </div> */}
            <div>
              {notification?.length && notification?.length > 0 ? (
                <div className="grid gap-4 ">
                  {notification?.map((not: any) => (
                    <div
                      key={not?.id}
                      className="bg-[#fffbfb] shadow-md rounded-[10px] px-3 py-5 flex flex-col gap-3"
                    >
                      <div className="flex items-center gap-2">
                        <Image
                          src={logo}
                          alt=""
                          width={32}
                          height={32}
                          className="object-cover"
                        />
                        <div>
                          <h2 className="text-sm font-medium text-[#222222]">{not?.data?.type}</h2>
                          <p className="text-[#7F7F7F] text-[10px]">{moment(not?.data?.created_at).calendar()}</p>
                        </div>
                      </div>
                      <div>
                        <p className="text-[#6A6A6A] text-xs">
                          {not?.data?.data}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col justify-center ">
                  <Image
                    src={nodata}
                    alt=""
                    className="w-[205px] h-[205px] mx-auto"
                  />
                  <div className="flex flex-col gap-2 justify-center text-center">
                    <h2 className="text-base text-[#164E63]">
                      No Notification
                    </h2>
                    <span className=" text-xs">
                      Your notifications, will show here, when it’s available
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      )}
    </>
  );
};

export default Notification;

"use client";
import React, { useState } from "react";

type Props = {
  close: (value: boolean) => void;
};

const Notification = ({ close }: Props) => {
  return (
    <div className="fixed top-[5%] left-0 w-full h-full flex items-center justify-center z-[999]">
      <div className="lg:w-[45%] md:w-8/12 w-10/12 h-max p-4 bg-white border border-secondary rounded-lg ">
        <header className="flex items-center mb-5 justify-between">
          <h3 className="text-xl font-semibold text-center w-[95%]">
            Notifications
          </h3>
          <button onClick={() => close(false)}>
            <svg
              className="cursor-pointer"
              xmlns="http://www.w3.org/2000/svg"
              width="46"
              height="46"
              viewBox="0 0 46 46"
              fill="none"
            >
              <path
                d="M15.0845 15.0854L30.1694 30.1704M30.1694 15.0854L15.0845 30.1704"
                stroke="#333333"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>
        </header>
        <hr className="border border-secondary mb-4" />
        {/* <div className="my-5 px-10 space-y-4 min-h-[200px] h-[60vh] overflow-scroll scrollbar-hide">
          {isLoading && (
            <div className="flex flex-col justify-center items-center">
              <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-primary"></div>
              <p className="text-sm text-gray-400">Loading...</p>
            </div>
          )}
          
        </div> */}
      </div>
    </div>
  );
};

export default Notification;

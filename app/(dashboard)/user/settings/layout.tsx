"use client";

import { ScreenLoader } from "@/components/ScreenLoader";
import { useUser } from "@/hooks/auth/useUser";
import React, { ReactNode } from "react";

type Props = {
  children: ReactNode;
};

const Layout = ({ children }: Props) => {
  const { data: user, isLoading } = useUser();

  if (isLoading) {
    return <ScreenLoader />;
  }

  return (
    <div className="flex flex-col gap-16">
      <div className="flex  justify-between">
        <h2 className="text-2xl font-medium text-[#163e63]">
          My Account Settings
        </h2>
        {/* <div className="flex flex-col gap-2 px-10">
          <p className="text-lg font-medium text-[#163e63]">
            {user?.user?.user_name}
          </p>
          <p className="text-lg font-medium text-[#163e63] uppercase">
            Account type: <span className="text-xs">{user?.user?.status}</span>
          </p>
          <p className="text-lg font-medium text-[#163e63]">Referral(s): 0</p>
        </div> */}
      </div>
      {children}
    </div>
  );
};

export default Layout;

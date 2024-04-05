"use client"
import { ScreenLoader } from "@/components/ScreenLoader";
import { useUser } from "@/hooks/auth/useUser";

import React from "react";

type Props = {};

const Settings = (props: Props) => {
  const { data: user, isLoading } = useUser();

  console.log(user, "dgygy");

  if (isLoading) {
    return <ScreenLoader />;
  }

  return (
    <main>
      <div className="flex  justify-between">
        <h2 className="text-lg font-medium text-[#1e293b]">
          My Account Settings
        </h2>
        <div className="flex flex-col gap-1">
          <p className="text-lg font-medium text-[#1e293b]">
            {user?.user?.user_name}
          </p>
          <p className="text-lg font-medium text-[#1e293b] uppercase">
            Account type: <span className="text-xs">{user?.user?.status}</span>
          </p>
          <p className="text-lg font-medium text-[#1e293b]">Referral(s): 0</p>
        </div>
      </div>
    </main>
  );
};

export default Settings;

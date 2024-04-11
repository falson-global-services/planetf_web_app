"use client";
import { ReadOnlyTextInput, TextInput } from "@/components/Form/TextInput";
import { ScreenLoader } from "@/components/ScreenLoader";
import { useUser } from "@/hooks/auth/useUser";
import React from "react";

type Props = {};

const Profile = (props: Props) => {
  const { data: user, isLoading } = useUser();

//   if (isLoading) {
//     return <ScreenLoader />;
//   }

  return (
    <div className="flex flex-col gap-4 w-full pb-16">
      <div className="flex  justify-between">
        <h2 className="text-2xl font-medium text-[#163e63]">My Profile</h2>
        <div className="flex flex-col gap-2 px-10">
          <p className="text-lg font-medium text-[#163e63]">
            {user?.user?.user_name}
          </p>
          <p className="text-lg font-medium text-[#163e63] uppercase">
            Account type: <span className="text-xs">{user?.user?.status}</span>
          </p>
          <p className="text-lg font-medium text-[#163e63]">Referral(s): 0</p>
        </div>
      </div>
      <div className="flex flex-col md:flex-row items-center w-full gap-5">
        <ReadOnlyTextInput label="First Name" />
        <ReadOnlyTextInput label="Last Name" />
      </div>
      <div className="flex flex-col md:flex-row items-center w-full gap-5">
        <ReadOnlyTextInput label="Username" />
        <ReadOnlyTextInput label="Phone Number" />
      </div>
      <div className="flex flex-col md:flex-row items-center w-full gap-5">
        <ReadOnlyTextInput label="Email" />
        <ReadOnlyTextInput label="Address" />
      </div>
      <div className="flex flex-col md:flex-row items-center w-full gap-5">
        <ReadOnlyTextInput label="Gender" />
        <ReadOnlyTextInput label="DOB" />
      </div>
      <div className="flex flex-col md:flex-row items-center w-full gap-5">
        <ReadOnlyTextInput label="BVN" />
        <ReadOnlyTextInput label="NIN" />
      </div>
    </div>
  );
};

export default Profile;

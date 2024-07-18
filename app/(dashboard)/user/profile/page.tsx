"use client";
import { ReadOnlyTextInput, TextInput } from "@/components/Form/TextInput";
import { ScreenLoader } from "@/components/ScreenLoader";
import { useUser } from "@/hooks/auth/useUser";
import { useReferals } from "@/hooks/queries/useReferals";
import React from "react";

type Props = {};

const Profile = (props: Props) => {
  const { data: user, isLoading } = useUser();
  const { data: referals } = useReferals();

  console.log(user, "user");

  const [firstName, lastName] = user?.user?.full_name?.split(" ") || ["", ""];

  if (isLoading) {
    return <ScreenLoader />;
  }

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
          <p className="text-lg font-medium text-[#163e63]">
            Referral(s): {referals?.length}
          </p>
        </div>
      </div>
      <div className="flex flex-col md:flex-row items-center w-full gap-5">
        {user?.user?.full_name && (
          <>
            <ReadOnlyTextInput label="First Name" value={`${firstName}`} />
            <ReadOnlyTextInput label="Last Name" value={`${lastName}`} />
          </>
        )}
      </div>
      <div className="flex flex-col md:flex-row items-center w-full gap-5">
        <ReadOnlyTextInput
          label="Username"
          value={`${user?.user?.user_name}`}
        />
        <ReadOnlyTextInput
          label="Phone Number"
          value={`${user?.user?.phoneno}`}
        />
      </div>
      <div className="flex flex-col md:flex-row items-center w-full gap-5">
        <ReadOnlyTextInput label="Email" value={`${user?.user?.email}`} />
        {user?.user?.address && (
          <ReadOnlyTextInput
            label="Address"
            value={user?.user?.address ? `${user?.user?.address}` : ""}
          />
        )}
      </div>
      <div className="flex flex-col md:flex-row items-center w-full gap-5">
        {user?.user?.gender && (
          <ReadOnlyTextInput
            label="Gender"
            value={user?.user?.gender ? `${user?.user?.gender}` : ""}
          />
        )}

        {user?.user?.dob && (
          <ReadOnlyTextInput
            label="DOB"
            value={user?.user?.dob ? `${user?.user?.dob}` : ""}
          />
        )}
      </div>
      <div className="flex flex-col md:flex-row items-center w-full gap-5">
        {user?.user?.bvn && (
          <ReadOnlyTextInput
            label="BVN"
            value={user?.user?.bvn ? `${user?.user?.bvn}` : ""}
          />
        )}

        {user?.user?.nin && (
          <ReadOnlyTextInput
            label="NIN"
            value={user?.user?.nin ? `${user?.user?.nin}` : ""}
          />
        )}
      </div>
    </div>
  );
};

export default Profile;

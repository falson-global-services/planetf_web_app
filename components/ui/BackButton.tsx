"use client";

import { ArrowBack } from "@/icons/Arrows";
import { useRouter } from "next/navigation";
import React from "react";

type Props = {};

export const BackButton = (props: Props) => {
  const router = useRouter();
  return (
    <div
      onClick={() => router.back()}
      className="flex items-center gap-3 cursor-pointer text-[#164E63]"
    >
      <ArrowBack />
      <span className=" text-base font-semibold ">Back</span>
    </div>
  );
};

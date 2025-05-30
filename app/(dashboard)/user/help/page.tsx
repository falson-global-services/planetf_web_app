"use client";

import CustomCard from "@/components/CustomCard";
import Link from "next/link";
import React from "react";
import { MdOutlineArrowRight } from "react-icons/md";

import { FaqIcon, SociahHandlesIcon } from "@/icons/SocialIcons";

type Props = {};

const Help = (props: Props) => {
  return (
    <div className="w-full grid grid-cols-1 xl:grid-cols-2 gap-7">
      <CustomCard className="w-full">
        <Link
          href={`/user/help/faq`}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <FaqIcon />
            <h4 className="text-xl font-bold text-right">FAQ</h4>
          </div>
          <MdOutlineArrowRight size={30} />
        </Link>
      </CustomCard>
      <CustomCard className="w-full">
        <Link
          href={`/user/help/social`}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <SociahHandlesIcon />
            <h4 className="text-xl font-bold text-right">
              Social Media Handles
            </h4>
          </div>
          <MdOutlineArrowRight size={30} />
        </Link>
      </CustomCard>
    </div>
  );
};

export default Help;

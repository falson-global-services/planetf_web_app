"use client";

import CustomCard from "@/components/CustomCard";
import { BASE_URL } from "@/utils/baseUrl";
import axios from "axios";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { MdOutlineArrowRight } from "react-icons/md";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScreenLoader } from "@/components/ScreenLoader";

type Props = {};

export interface Support {
  value: string;
  name: string;
  id: string;
}

const Help = (props: Props) => {
  const [support, setSupport] = useState<Support[]>();
  const [loading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchSuport = async () => {
      setIsLoading(true);
      const response = await axios.get(
        `https://softconnet.com.ng/api/v3/support`
      );

      if (response?.data?.success === 1) {
        setSupport(response?.data?.data);
        setIsLoading(false);
      } else {
        setIsLoading(false);
        throw new Error(response?.data?.message);
      }
    };
    fetchSuport();
  }, []);

  if (loading) {
    return <ScreenLoader />;
  }

  return (
    <div className="w-full grid grid-cols-1 xl:grid-cols-2 gap-7">
      {support?.map((sup: Support) => (
        <a
          key={sup?.id}
          href={`${
            sup?.name === "support_whatsapp"
              ? `https://wa.me/${sup?.value}`
              : sup?.name === "support_email"
              ? `mailto:${sup?.value}`
              : sup?.name === "support_call"
              ? `tel:${sup?.value}`
              : `${sup?.value}`
          } `}
          target="_blank"
          rel="noopener noreferrer"
        >
          <CustomCard
            key={sup?.id}
            className="w-full flex items-center justify-between"
          >
            <h4 className="text-3xl font-bold text-right capitalize">
              {sup?.name}
            </h4>

            <MdOutlineArrowRight size={30} />
          </CustomCard>
        </a>
      ))}

      <CustomCard className="w-full">
        <Link
          href={`/user/help/faq`}
          className="flex items-center justify-between"
        >
          <h4 className="text-3xl font-bold text-right">FAQ</h4>
          <MdOutlineArrowRight size={30} />
        </Link>
      </CustomCard>
      {/* <CustomCard className="w-full">
        <div className="flex items-center justify-between">
          <h4 className="text-3xl font-bold text-right">Rate Us</h4>
          <MdOutlineArrowRight size={30} />
        </div>
      </CustomCard> */}
    </div>
  );
};

export default Help;

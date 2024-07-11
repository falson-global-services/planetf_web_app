"use client";
import CustomCard from "@/components/CustomCard";
import { billPayment } from "@/components/dashboard/Dashboard";
import { useUser } from "@/hooks/auth/useUser";
import Link from "next/link";
import React from "react";
import Marquee from "react-fast-marquee";

type Props = {};

const Products = (props: Props) => {
  const { data: user } = useUser();
  return (
    <div className="flex flex-col gap-10">
      <div className="bg-red-500 py-5 px-3 flex items-center gap-5 text-white rounded-[10px]">
        <h1 className="text-2xl font-bold whitespace-nowrap "> 🌟NEW</h1>
        <Marquee play pauseOnHover className="cursor-pointer text-2xl ">
          {user?.news}
        </Marquee>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5 ">
        {billPayment?.map((bill) => (
          <CustomCard key={bill?.id} className="bg-white">
            <Link href={bill?.url} className="flex items-center flex-col gap-5">
              {bill?.subIcon}
              <span className="text-black">{bill?.title}</span>
            </Link>
          </CustomCard>
        ))}
      </div>
    </div>
  );
};

export default Products;

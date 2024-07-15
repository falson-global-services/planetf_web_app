"use client";

import React, { useEffect, useState } from "react";
import CustomCard from "../CustomCard";
import { IoWalletOutline } from "react-icons/io5";
import Link from "next/link";
import Swal from "sweetalert2";
import { FaArrowRightArrowLeft } from "react-icons/fa6";
import {
  FaGraduationCap,
  FaPhoneAlt,
  FaRegLightbulb,
  FaWallet,
} from "react-icons/fa";
import { IoPhonePortraitOutline, IoTvSharp } from "react-icons/io5";
import Marquee from "react-fast-marquee";
import {
  AirtimeIcon,
  AirtimeToCashIcon,
  DataIcon,
  EducationIcon,
  ElectricityIcon,
  TvIcon,
  WalletTransferIcon,
} from "@/icons/ProductIcons";
import { MdOutlineMoreHoriz } from "react-icons/md";

type Prop = {
  user: any;
};

export const billPayment = [
  {
    id: 1,
    title: "Buy Airtime",
    url: "/user/buy-airtime",
    subIcon: <AirtimeIcon className=" " />,
  },
  // { id: 2, title: "Buy Airtime Pin", url: "/user/buy-airtimepin" },
  {
    id: 3,
    title: "Buy Data",
    url: "/user/buy-data",
    subIcon: <DataIcon />,
  },
  // { id: 4, title: "Buy Data Pin", url: "/user/buy-datapin" },
  {
    id: 5,
    title: "Buy TV",
    url: "/user/buy-tv",
    subIcon: <TvIcon />,
  },
  {
    id: 6,
    title: "Buy Electricity",
    url: "/user/buy-electricity",
    subIcon: <ElectricityIcon />,
  },
  // { id: 8, title: "Betting Topup", url: "/user/betting" },
  {
    id: 9,
    title: "Education",
    url: "/user/result-checker",
    subIcon: <EducationIcon />,
  },
  {
    id: 10,
    title: "Airtime To Cash",
    url: "/user/airtime-converter",
    subIcon: <AirtimeToCashIcon />,
  },
  {
    id: 10,
    title: "Transfer To Wallet",
    url: "/user/wallet-transfer",
    subIcon: <WalletTransferIcon />,
  },
];

const Dashboard = ({ user }: Prop) => {
  const formatCurrency = (value: any) => {
    const parsedValue = Number(value);
    if (isNaN(parsedValue)) return "0.00";

    // Use toLocaleString to format the number with commas for thousands separator
    const formattedValue = parsedValue.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    return formattedValue;
  };

  const wallet = formatCurrency(user?.balances?.wallet);
  const bonus = formatCurrency(user?.balances?.bonus);
  const agent_commision = formatCurrency(user?.balances?.agent_commision);
  const points = formatCurrency(user?.balances?.points);
  const general_market = formatCurrency(user?.balances?.general_market);

  console.log(user, "user");

  const banner = user?.others?.banner;

  useEffect(() => {
    Swal.fire({
      title: `Hi, ${user?.user?.user_name}`,
      html: `
        <img src="https://softconnet.com.ng/banners/${banner}" alt="Banner Image" width="500" height="200" style="display:block; margin:auto;">
      `,
      confirmButtonColor: "#164e63",
      confirmButtonText: "More",
      showCancelButton: true,
      cancelButtonText: "OK",
      preConfirm: () => {
        window.location.href = "/user";
      },
      allowOutsideClick: true,
    });

    // <ul style="list-style-type:none; margin:10; ">
    //       ${user?.news
    //         .split("\r\n")
    //         .map(
    //           (item: any) =>
    //             `<li style="text-align:left; margin:3 0;">${item}</li>`
    //         )
    //         .join("")}
    //     </ul>

    if (user && user?.user?.email_valid == 0) {
      Swal.fire({
        title: "Email Verification Required",
        text: "Please verify your email to access all features.",
        icon: "warning",
        confirmButtonText: "Verify Email",
        showCancelButton: true,
        cancelButtonText: "Later",
      }).then((result) => {
        if (result.isConfirmed) {
          window.location.href = "/email-verify";
        }
      });
    }
  }, [banner, user]);

  return (
    <>
      <div className="bg-red-500 py-5 px-3 flex items-center gap-5 text-white rounded-[10px]">
        <h1 className="text-2xl font-bold whitespace-nowrap "> 🌟NEW</h1>
        <Marquee play pauseOnHover className="cursor-pointer text-2xl ">
          {user?.news}
        </Marquee>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4  gap-x-3 gap-y-4 my-5">
        <CustomCard className="" hover>
          <Link
            href="/user/fundwallet"
            className="flex items-center justify-between"
          >
            <div>
              <IoWalletOutline size={30} />
            </div>
            <div>
              <h4 className="text-2xl md:text-3xl font-bold text-right">
                ₦ {wallet}
              </h4>
              <p className="text-sm md:text-base font-semibold capitalize text-right">
                wallet balance
              </p>
            </div>
          </Link>
        </CustomCard>
        <CustomCard className="" hover>
          <Link
            href="/user/refer"
            className="flex items-center justify-between"
          >
            <div>
              <IoWalletOutline size={30} />
            </div>
            <div>
              <h4 className="text-2xl md:text-3xl font-bold text-right">
                ₦ {bonus}
              </h4>
              <p className="text-sm md:text-base font-semibold capitalize text-right">
                bonus balance
              </p>
            </div>
          </Link>
        </CustomCard>
        <CustomCard className="" hover>
          <Link
            href="/user/commission/commission-record"
            className="flex items-center justify-between"
          >
            <div>
              <IoWalletOutline size={30} />
            </div>
            <div>
              <h4 className="text-2xl md:text-3xl font-bold text-right">
                ₦ {agent_commision}
              </h4>
              <p className="text-sm md:text-base font-semibold capitalize text-right">
                commission balance
              </p>
            </div>
          </Link>
        </CustomCard>

        <CustomCard className="" hover>
          <Link
            href="/user/salesreport"
            className="flex items-center justify-between"
          >
            <IoWalletOutline size={30} />

            <div>
              <h4 className="text-2xl md:text-3xl font-bold text-right">0</h4>
              <p className="text-sm md:text-base font-semibold capitalize text-right">
                Transaction Count
              </p>
            </div>
          </Link>
        </CustomCard>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-4 gap-y-5 mt-5">
        {billPayment.slice(0, 3).map((bill) => (
          <CustomCard key={bill?.id} className="bg-white" hover>
            <Link href={bill?.url} className="flex items-center flex-col gap-5">
              {bill?.subIcon}
              <span className="text-black">{bill?.title}</span>
            </Link>
          </CustomCard>
        ))}
        <CustomCard className="bg-white" hover>
          <Link
            href="/user/products"
            className="flex items-center flex-col gap-5"
          >
            <MdOutlineMoreHoriz color="black" size={24} />
            <span className="text-black">More</span>
          </Link>
        </CustomCard>
      </div>
    </>
  );
};

export default Dashboard;

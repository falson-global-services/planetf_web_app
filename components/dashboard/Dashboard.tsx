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
import { ArrowRight } from "@/icons/Arrows";
import { PlusCircle } from "lucide-react";
import { DateRange } from "react-day-picker";
import { getTransaction } from "@/query/getTransactions";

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
  {
    id: 2,
    title: "Buy Airtime Pin",
    subIcon: <AirtimeIcon className=" " />,
    url: "/user/buy-airtimepin",
  },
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
  {
    id: 11,
    title: "Biz Verification",
    url: "/user/biz-verification",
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
  const [transactionData, setTransactionData] = useState([]);
  const [date, setDate] = useState<DateRange | undefined>({
    from: new Date(2024, 0, 1),
    to: new Date(Date.now()),
  });
  const [isLoading, setIsLoading] = useState(false);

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

  useEffect(() => {
    const fetchTransactionData = async () => {
      setIsLoading(true);
      try {
        const dateFrom = date?.from
          ? new Date(date?.from).toISOString().split("T")[0]
          : "";
        const dateTo = date?.to
          ? new Date(date?.to).toISOString().split("T")[0]
          : "";

        const data = await getTransaction(`${dateFrom}`, `${dateTo}`);

        setTransactionData(data?.data);
        setIsLoading(false);
      } catch (error: any) {
        setIsLoading(false);
      }
    };
    fetchTransactionData();
  }, [date?.from, date?.to]);

  return (
    <>
      <div className="bg-red-500 py-5 px-3 flex items-center gap-5 text-white rounded-[10px]">
        <h1 className="text-2xl font-bold whitespace-nowrap "> 🌟NEW</h1>
        <Marquee play pauseOnHover className="cursor-pointer text-2xl ">
          {user?.news}
        </Marquee>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4  gap-x-3 gap-y-4 my-5">
        <Link
          href="/user/fundwallet"
          className="  bg-gradient-to-br from-[#2d5f72] to-[#279baa] rounded-[10px] border border-white py-3.5 px-7 relative cursor-pointer hover:scale-105 transition duration-200"
        >
          <h1 className="text-zinc-100 text-base ">Main Balance</h1>
          <div className="mt-7 flex items-center justify-between text-white">
            <div>
              <h2 className="text-white text-[11px] font-normal ">
                Available balance
              </h2>
              <h1 className="text-zinc-100 text-[22px] "> ₦{wallet}</h1>
              {/* <p className="text-white text-[10px]">Updated 10 sec ago</p> */}
            </div>
            {/* <div className="text-white">
              <ArrowRight />
            </div> */}
            <div className="bg-[#d3ba1d] h-10 px-2 rounded-lg flex items-center duration-300 justify-center gap-1 text-[#164e63] z-10">
              {/* <PlusCircle /> */}
              <span className=" text-sm font-semibold ">Add Money</span>
            </div>
          </div>

          <div className="w-[92px] h-[130.38px] absolute right-0 top-7">
            <div className="w-[92px] h-[90px] left-0 top-0 absolute bg-neutral-100/20 rounded-full" />
            <div className="w-[92px] h-[90px] left-0 top-[40.38px] absolute bg-neutral-100/20 rounded-full" />
          </div>
        </Link>

        <Link
          href="/user/refer"
          className="  bg-gradient-to-r from-zinc-700 to-yellow-400  rounded-[10px] border border-white py-3.5 px-7 relative cursor-pointer hover:scale-105 transition duration-200"
        >
          <h1 className="text-zinc-100 text-base ">Bonus Balance</h1>
          <div className="mt-7 flex items-center justify-between text-black">
            <div>
              <h2 className="text-white text-[11px] font-normal ">
                Available balance
              </h2>
              <h1 className="text-zinc-100 text-[22px] "> ₦ {bonus}</h1>
              {/* <p className="text-white text-[10px]">Updated 10 sec ago</p> */}
            </div>
            <div className="text-black">
              <ArrowRight />
            </div>
          </div>
          <div className="w-[92px] h-[130.38px] absolute right-0 top-7">
            <div className="w-[92px] h-[90px] left-0 top-0 absolute bg-neutral-100/20 rounded-full" />
            <div className="w-[92px] h-[90px] left-0 top-[40.38px] absolute bg-neutral-100/20 rounded-full" />
          </div>
        </Link>
        <Link
          href="/user/commission/commission-record"
          className="hover:scale-105 transition duration-200 bg-gradient-to-r from-zinc-700 to-yellow-400  rounded-[10px] border border-white py-3.5 px-7 relative cursor-pointer"
        >
          <h1 className="text-zinc-100 text-base ">Commision Balance</h1>
          <div className="mt-7 flex items-center justify-between text-white">
            <div>
              <h2 className="text-white text-[11px] font-normal ">
                Available balance
              </h2>
              <h1 className="text-zinc-100 text-[22px] ">
                {" "}
                ₦ {agent_commision}
              </h1>
              {/* <p className="text-white text-[10px]">Updated 10 sec ago</p> */}
            </div>
            <div className="text-black">
              <ArrowRight />
            </div>
          </div>
          <div className="w-[92px] h-[130.38px] absolute right-0 top-7">
            <div className="w-[92px] h-[90px] left-0 top-0 absolute bg-neutral-100/20 rounded-full" />
            <div className="w-[92px] h-[90px] left-0 top-[40.38px] absolute bg-neutral-100/20 rounded-full" />
          </div>
        </Link>

        <Link
          href="/user/salesreport"
          className="hover:scale-105 transition duration-200 bg-gradient-to-r from-cyan-500 to-[#2d5f72]  rounded-[10px] border border-white py-3.5 px-7 relative cursor-pointer"
        >
          <h1 className="text-zinc-100 text-base ">Transaction Count</h1>
          <div className="mt-7 flex items-center justify-between text-white">
            <div>
              <h2 className="text-white text-[11px] font-normal ">
                Available Transaction
              </h2>
              <h1 className="text-zinc-100 text-[22px] ">
                {transactionData?.length}
              </h1>
              {/* <p className="text-white text-[10px]">Updated 10 sec ago</p> */}
            </div>
            <div className="text-black">
              <ArrowRight />
            </div>
          </div>
          <div className="w-[92px] h-[130.38px] absolute right-0 top-7">
            <div className="w-[92px] h-[90px] left-0 top-0 absolute bg-neutral-100/20 rounded-full" />
            <div className="w-[92px] h-[90px] left-0 top-[40.38px] absolute bg-neutral-100/20 rounded-full" />
          </div>
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-4 gap-y-5 mt-5">
        {billPayment.slice(0, 4).map((bill) => (
          <CustomCard key={bill?.id} className="bg-white">
            <Link href={bill?.url} className="flex items-center flex-col gap-5">
              {bill?.subIcon}
              <span className="text-black">{bill?.title}</span>
            </Link>
          </CustomCard>
        ))}
        <CustomCard className="bg-white">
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

"use client";
import CustomCard from "@/components/CustomCard";
import { NewBadge } from "@/components/NewBadge";
import { billPayment } from "@/components/dashboard/Dashboard";
import { useUser } from "@/hooks/auth/useUser";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";
import Marquee from "react-fast-marquee";
import Swal from "sweetalert2";

type Props = {};

const Products = (props: Props) => {
  const { data: user } = useUser();
  const router = useRouter();

  const handleWalletTransferClick = (e: React.MouseEvent) => {
    if (!user?.user?.bvn && !user?.user?.nin) {
      e.preventDefault();
      Swal.fire({
        title: "Account Restricted",
        html: "Complete your KYC to use transfer <br /> <br /> Complete your KYC to use bonus <br /> </br /> Complete your KYC to use commission",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Complete KYC",
        allowOutsideClick: false,
      }).then((result) => {
        if (result.isConfirmed) {
          router.push("/kyc");
        }
      });
    }
  };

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
            <Link
              href={bill?.url}
              className="flex items-center flex-col gap-5"
              onClick={
                bill?.url === "/user/wallet-transfer"
                  ? handleWalletTransferClick
                  : undefined
              }
            >
              {bill?.subIcon}
              <span className="text-black text-center">
                {bill?.title}
                {bill?.isNew && <NewBadge className="ml-2 inline-block" />}
              </span>
            </Link>
          </CustomCard>
        ))}
      </div>
    </div>
  );
};

export default Products;

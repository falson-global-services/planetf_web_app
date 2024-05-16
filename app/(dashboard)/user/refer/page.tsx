"use client";

import CustomCard from "@/components/CustomCard";
import { useUser } from "@/hooks/auth/useUser";
import Image from "next/image";
import React from "react";
import refer from "@/images/newrefer.png";
import { ReadOnlyTextInput } from "@/components/Form/TextInput";
import { RWebShare } from "react-web-share";
import CustomButton from "@/components/Form/CustomButton";
import { toast } from "react-toastify";
import { ScreenLoader } from "@/components/ScreenLoader";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import avatar from "@/images/avatar.png";
import { CopyIcon, NairaIcon, UploadIcon, UserIcon } from "@/icons/ReferIcons";
import { CopyToClipboard } from "react-copy-to-clipboard";
import Swal from "sweetalert2";
import "swiper/css";
import "swiper/css/bundle";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";

type Props = {};

const Refer = (props: Props) => {
  const { data: user, isPending } = useUser();

  const banner = user?.others?.banner;

  console.log(user?.others?.banner, "s");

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

  const bonus = formatCurrency(user?.balances?.bonus);

  if (isPending) {
    return <ScreenLoader />;
  }

  return (
    <main className="flex flex-col gap-8 min-h-screen pb-12 -mt-7">
      <div className="grid grid-cols-2 gap-5">
        <CustomCard hover className="bg-[#FDFDFD] !text-[#000000CC]  md:px-8 ">
          {/* <div className="flex flex-col gap-2 md:gap-0 md:flex md:items-center md:justify-between">
            <p className="md:text-3xl font-semibold capitalize md:text-right">
              Earn Money
            </p>
            <h4 className="md:text-2xl font-bold md:text-right">
              ₦ {formatCurrency(bonus)}
            </h4>
          </div> */}
          <div className=" flex flex-col gap-3 sm:gap-0 sm:flex-row sm:items-center justify-between">
            <p className="text-base sm:text-3xl font-semibold capitalize text-left sm:text-right">
              Earn Money
            </p>
            <h4 className="text-base sm:text-2xl font-bold sm:text-right">
              ₦{formatCurrency(bonus)}
            </h4>
          </div>
        </CustomCard>
        <CustomCard hover className="bg-[#FDFDFD] !text-[#000000CC] px-8 !pb-8">
          <div className=" flex flex-col gap-3 sm:gap-0 sm:flex-row sm:items-center justify-between">
            <p className="text-base sm:text-3xl font-semibold capitalize text-left sm:text-right">
              Invitees
            </p>
            <h4 className="text-base sm:text-2xl font-bold sm:text-right">0</h4>
          </div>
        </CustomCard>
      </div>

      <CustomCard
        hover
        className="flex flex-col gap-5 bg-[#FDFDFD] !text-[#000000CC] px-8 "
      >
        <div className="flex items-center justify-between">
          <section className="flex -space-x-4">
            <Avatar className="w-[32px] h-[32px]">
              <AvatarImage src={user?.user?.photo} />
              <AvatarFallback>
                <Image src={avatar} alt="avatar" />
              </AvatarFallback>
            </Avatar>
            <Avatar className="w-[32px] h-[32px]">
              <AvatarImage src={user?.user?.photo} />
              <AvatarFallback>
                <Image src={avatar} alt="avatar" />
              </AvatarFallback>
            </Avatar>
            <Avatar className="w-[32px] h-[32px]">
              <AvatarImage src={user?.user?.photo} />
              <AvatarFallback>
                <Image src={avatar} alt="avatar" />
              </AvatarFallback>
            </Avatar>
            {/* {...Array(5)?.map((_, index) => {
              return (
                <Avatar className="w-[32px] h-[32px]" key={index}>
                  <AvatarImage src={user?.user?.photo} />
                  <AvatarFallback>
                    <Image src={avatar} alt="avatar" />
                  </AvatarFallback>
                </Avatar>
              );
            })} */}
          </section>
          <Link href="/user/refer/history" className="flex items-center gap-2">
            <p>View History</p>
            <ArrowRight />
          </Link>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <p className="text-sm">Total Referred</p>
            <p className="text-sm mr-5">0 Friend</p>
          </div>
          <div className="bg-[#F9D206] border rounded-[10px] h-1.5 w-full " />
          <p className="text-center text-xs font-medium">
            0 out of 0 referrals completed KYC
          </p>
        </div>
      </CustomCard>

      <CustomCard
        hover
        className="flex flex-col gap-5 bg-[#FDFDFD] !text-[#000000CC] "
      >
        <h2 className="text-center text-base sm:text-2xl font-semibold">
          How to Earn
        </h2>

        <div className="grid grid-cols-5 items-center">
          <div className="flex flex-col gap-2 sm:items-center">
            <UploadIcon />
            <p className="text-xs sm:text-sm sm:font-medium">Share link</p>
          </div>
          <div className="border-2 border-dashed border-[#000] w-8 sm:max-w-[80px] h-1" />
          <div className="flex flex-col gap-2 sm:items-center">
            <UserIcon />
            <p className="text-xs sm:text-sm sm:font-medium">
              Friend accept invite
            </p>
          </div>
          <div className="border-2 border-dashed border-[#000]  w-8 sm:max-w-[80px] h-1" />
          <div className="flex flex-col gap-2 pb-8 sm:items-center">
            <NairaIcon />
            <p className="text-xs sm:text-sm sm:font-medium">
              Friend fund wallet
            </p>
          </div>
        </div>
      </CustomCard>
      <div className="w-11/12 mx-auto flex justify-center">
        <Swiper
          spaceBetween={30}
          slidesPerView={1}
          centeredSlides={true}
          autoplay={{
            delay: 3500,
            disableOnInteraction: false,
          }}
          modules={[Autoplay]}
          className=" rounded-lg"
        >
          <SwiperSlide className="w-full h-28">
            <Image
              src={`https://softconnet.com.ng/banners/${banner}` || refer}
              alt=""
              width={600}
              height={112}
              className="w-full h-full object-cover"
            />
          </SwiperSlide>
          <SwiperSlide className="w-full h-28">
            <Image
              src={`https://softconnet.com.ng/banners/${banner}` || refer}
              alt=""
              width={600}
              height={112}
              className="w-full h-full  object-cover"
            />
          </SwiperSlide>
          <SwiperSlide className="w-full h-28">
            <Image
              src={`https://softconnet.com.ng/banners/${banner}` || refer}
              alt=""
              width={600}
              height={112}
              className="w-full h-full object-cover"
            />
          </SwiperSlide>
        </Swiper>
      </div>

      <div className="grid grid-cols-2 gap-5 my-10 cursor-pointer">
        <CopyToClipboard
          text={`${user?.user?.user_name}`}
          onCopy={() =>
            Swal.fire({
              icon: "success",
              title: "Copied!",
              showConfirmButton: false,
              timer: 1500,
            })
          }
        >
          <div className="bg-[#2d5f72] rounded-[10px] flex justify-between items-center px-2 sm:px-8 py-2 sm:py-3">
            <div className="flex flex-col gap-1 text-[#FDFDFD]">
              <p className="text-xs sm:text-sm">Your referral code</p>
              <p className="uppercase text-sm sm:text-xl font-semibold">
                {user?.user?.user_name}
              </p>
            </div>
            <div className="">
              <CopyIcon />
            </div>
          </div>
        </CopyToClipboard>

        <RWebShare
          data={{
            title: `Referal Code`,
            url: `${user?.user?.user_name}`,
            text: `Share your referal Code`,
          }}
          onClick={() => toast.success("shared successfully!")}
        >
          <button className="bg-[#2d5f72] w-full  rounded-[10px] px-2 sm:px-8 py-2 sm:py-3  text-white">
            Share
          </button>
        </RWebShare>
      </div>
    </main>
  );
};

export default Refer;

import React from "react";
import mobile from "@/images/mobile.png";
import Image from "next/image";
import google from "@/images/google.svg";
import app from "@/images/appstore.svg";
import { CustomerIcons, RatingIcon } from "@/icons/Rating";
import Link from "next/link";

type Props = {};

export const WhoWeAre = (props: Props) => {
  return (
    <section id="about" className="max-w-7xl mx-auto bg-gradient-to-r from-[#164E63] to-[#1D202326] text-white  my-5  rounded-t-[32px] lg:rounded-[24px] shadow-customShadow2 flex flex-col lg:flex-row justify-between items-center min-h-[600px]">
      <div className="w-full min-w-0 lg:w-auto lg:px-10 px-5 flex-1 flex flex-col gap-6 py-12 lg:py-0">
        <h2 className="text-base text-[#F9D206]">Who we are</h2>
        <h1 className="text-2xl lg:text-5xl lg:leading-[66px]">
          Architected for speed and reliability
        </h1>

        <div className=" flex">
          <div className="w-1/2 min-w-0 flex flex-col gap-2 border border-[#F5F5FF1A] p-3 min-[375px]:p-5">
            <h1 className="text-xl lg:text-4xl text-[#F9D206]">20,000+</h1>
            <p className="text-base text-[#F9F9F9] min-[375px]:whitespace-nowrap">
              Happy Customers
            </p>
          </div>
          <div className="w-1/2 min-w-0 flex flex-col gap-2 border border-[#F5F5FF1A] p-3 min-[375px]:p-5">
            <h1 className="text-sm text-[#F9F9F9]">Rated</h1>
            <RatingIcon />
            <CustomerIcons />
          </div>
        </div>
        <p className="text-base lg:text-xl text-[#F9F9F9]">
          At PlanetF, we&apos;re dedicated to simplifying your life by
          revolutionizing the way you manage your utility bills. <br />
          <span className="text-[#8D9BF1]">Read more</span>
        </p>
        <div className="flex items-center gap-2">
          <Link href="https://play.google.com/store/apps/details?id=com.platnetef" className="min-w-0">
            <Image src={google} alt="google" className="cursor-pointer" />
          </Link>
          <Image src={app} alt="appstore" className="min-w-0 cursor-pointer" />
        </div>
      </div>
      <div className="flex-1 pt-9 ">
        <Image src={mobile} alt="img" className="w-full h-full" />
      </div>
    </section>
  );
};

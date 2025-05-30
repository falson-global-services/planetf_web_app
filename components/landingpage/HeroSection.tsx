"use client"
import React from "react";
import google from "@/images/google.svg";
import app from "@/images/appstore.svg";
import Image from "next/image";
import hero from "@/images/heroimg.png";
import Link from "next/link";

type Props = {};

export const HeroSection = (props: Props) => {
  return (
    <section id="home" className="mt-12 lg:mt-28 max-w-sm lg:max-w-5xl mx-auto px-8 lg:px-0 ">
      <div className="max-w-[800px] mx-auto text-center ">
        <div className="flex items-center justify-center gap-5">
          <div className="border-2 w-[105px] bg-gradientMain" />
          <div className="border border-[#164E6380] flex items-center justify-center py-1 px-6">
            <span className="text-primary text-xs whitespace-nowrap sm:text-sm">
              Personalized Plans
            </span>
          </div>
          <div className="border-2 w-[105px] bg-gradientMain" />
        </div>
        <div className="flex flex-col gap-5">
          <h1 className="text-4xl lg:text-[60px] text-center leading-[3rem] lg:leading-[3.7rem] mt-4">
            Ready to change the way you{" "}
            <span className="text-[#00923F]">money?</span>
          </h1>
          <p className="text-sm md:text-xl text-[#7F7F7F] max-w-[545px] mx-auto text-center">
            Together, we envision a future where everyone can manage their
            utility bills with ease and peace of mind.
          </p>
          <div className="flex items-center justify-center gap-2">
            <Link href="https://play.google.com/store/apps/details?id=com.platnetef">
              <Image src={google} alt="google" className="cursor-pointer" />
            </Link>
            <Image src={app} alt="appstore" className="cursor-pointer" />
          </div>
        </div>
      </div>
      <div className="relative w-full lg:h-[600px] mt-5 lg:mt-20">
        <Image src={hero} alt="hero" className="w-full h-full object-cover" />
      </div>
    </section>
  );
};

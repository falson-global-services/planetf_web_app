import React from "react";
import google from "@/images/google.svg";
import app from "@/images/appstore.svg";
import Image from "next/image";
import hero from "@/images/heroimg.png";

type Props = {};

export const HeroSection = (props: Props) => {
  return (
    <section className="mt-28 max-w-5xl mx-auto">
      <div className="max-w-[800px] mx-auto text-center ">
        <div className="flex items-center justify-center gap-5">
          <div className="border-2 w-[105px] bg-gradientMain" />
          <div className="border border-[#164E6380] flex items-center justify-center py-1 px-6">
            <span className="text-primary text-sm">Personalized Plans</span>
          </div>
          <div className="border-2 w-[105px] bg-gradientMain" />
        </div>
        <div className="flex flex-col gap-5">
          <h1 className="text-[60px] text-center leading-[3.7rem] mt-2">
            Ready to change the way you make{" "}
            <span className="text-[#00923F]">money?</span>
          </h1>
          <p className="text-xl text-[#7F7F7F] max-w-[545px] mx-auto text-center">
            Together, we envision a future where everyone can manage their
            utility bills with ease and peace of mind.
          </p>
          <div className="flex items-center justify-center gap-2">
            <Image src={google} alt="google" className="cursor-pointer" />
            <Image src={app} alt="appstore" className="cursor-pointer" />
          </div>
        </div>
      </div>
      <div className="relative w-full h-[625px]">
        <Image src={hero} alt="hero" className="w-full h-full"/>
      </div>
    </section>
  );
};

"use client";
import React, { useEffect, useState } from "react";
import google from "@/images/google.svg";
import app from "@/images/appstore.svg";
import Image from "next/image";
import hero from "@/images/heroimg.png";
import Link from "next/link";
import { ArrowDown } from "lucide-react";

type Props = {};

const headlines = [
  <>
    Ready to change the way you <span className="text-[#00923F]">money?</span>
  </>,
  <>
    Take control of your utility bills easily and save{" "}
    <span className="text-[#F9D206]">cash</span>
  </>,
];

export const HeroSection = (props: Props) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % headlines.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section
      id="home"
      className="mt-12 lg:mt-28 max-w-sm lg:max-w-5xl mx-auto px-8 lg:px-0 "
    >
      <div className="max-w-[800px] mx-auto text-center ">
        <a
          href="#gifts"
          className="mb-8 inline-flex min-h-[44px] items-center gap-3 rounded-full border border-emerald-200 bg-emerald-50 py-1.5 pl-2 pr-4 text-left text-sm text-emerald-900 hover:border-emerald-600"
        >
          <span className="rounded-full bg-red-600 px-2.5 py-1 text-xs font-bold text-white">New</span>
          Send light, data, airtime or TV as a gift
          <ArrowDown size={16} aria-hidden="true" className="shrink-0" />
        </a>
        <div
          className="flex items-center justify-center gap-5"
          data-aos="fade-down"
        >
          <div className="border-2 w-[105px] bg-gradientMain" />
          <div className="border border-[#164E6380] flex items-center justify-center py-1 px-6">
            <span className="text-primary text-xs whitespace-nowrap sm:text-sm">
              Personalized Plans
            </span>
          </div>
          <div className="border-2 w-[105px] bg-gradientMain" />
        </div>
        <div className="flex flex-col gap-5">
          <div
            className="relative  mt-4 flex items-center justify-center "
            data-aos="fade-up"
          >
            <h1 className="text-4xl lg:text-[60px] text-center leading-[3rem] lg:leading-[3.8rem] transition-opacity duration-1000 ease-in-out opacity-100">
              {headlines[currentIndex]}
            </h1>
          </div>

          <p
            className="text-sm md:text-xl text-[#7F7F7F] max-w-[545px] mx-auto text-center"
            data-aos="fade-up"
            data-aos-delay="200"
          >
            Together, we envision a future where everyone can manage their
            utility bills with ease and peace of mind.
          </p>
          <div
            data-aos="zoom-in"
            data-aos-delay="400"
            className="flex items-center justify-center gap-2"
          >
            <Link href="https://play.google.com/store/apps/details?id=com.platnetef">
              <Image src={google} alt="google" className="cursor-pointer" />
            </Link>
            <Image src={app} alt="appstore" className="cursor-pointer" />
          </div>
        </div>
      </div>
      <div
        data-aos="fade-up"
        data-aos-delay="500"
        className="relative w-full h-[300px] lg:h-[600px] mt-5 lg:mt-20"
      >
        <Image
          src={hero}
          alt="hero"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 1024px"
          className="object-cover"
        />
      </div>
    </section>
  );
};

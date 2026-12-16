"use client";
import React, { ReactNode, useEffect, useState } from "react";
import authbg from "@/images/authbg.webp";
import authbg2 from "@/images/authimg2.webp";
import Image from "next/image";
import { BackIcon } from "@/icons/BackIcon";
import { useRouter } from "next/navigation";
import Link from "next/link";
import logo from "@/images/planetf-.png";

type Props = {
  children: ReactNode;
  title: string;
  desc: string;
  center?: boolean;
};

const images = [authbg, authbg2];

const AuthLayout = ({ children, title, desc, center }: Props) => {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <main className="min-h-screen flex items-center justify-center lg:bg-[#F9D206] px-4 py-8">
      {/* Left illustration — desktop only */}
      <div className="hidden lg:flex flex-1 items-center justify-center transition-opacity duration-500 ease-in-out">
        <Image src={images[currentIndex]} alt="" sizes="669px" className="h-auto w-full max-w-[669px]" />
      </div>

      {/* Auth card */}
      <div className="w-full max-w-[480px] lg:mr-14 my-4">
        <div
          className="bg-white border border-[#E8E8E8]/70 rounded-[28px] overflow-hidden"
          style={{ boxShadow: "0 8px 48px rgba(0,0,0,0.10), 0 2px 8px rgba(0,0,0,0.06)" }}
        >
          {/* Brand accent bar */}
          <div
            className="h-[3px] w-full"
            style={{ background: "linear-gradient(90deg, #164e63 0%, #0e7490 60%, #164e63 100%)" }}
          />

          <div className="px-7 py-8 sm:px-9">
            {/* Back · Logo · Spacer */}
            <div className="flex items-center justify-between mb-7">
              <button
                onClick={() => router.back()}
                aria-label="Go back"
                className="w-9 h-9 rounded-full border border-gray-100 flex items-center justify-center hover:bg-gray-50 transition-colors"
              >
                <BackIcon />
              </button>
              <Link href="/">
                <Image src={logo} alt="PlanetF" width={52} height={52} className="object-contain" />
              </Link>
              <div className="w-9" />
            </div>

            {/* Title + description */}
            <div className={`mb-7 ${center ? "text-center" : ""}`}>
              <h1 className="text-[22px] font-bold text-gray-900 leading-tight mb-1.5">{title}</h1>
              <p className="text-[15px] text-gray-500 leading-relaxed">{desc}</p>
            </div>

            {children}
          </div>
        </div>
      </div>
    </main>
  );
};

export default AuthLayout;

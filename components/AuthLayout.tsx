"use client";
import React, { ReactNode, useEffect, useState } from "react";
import authbg from "@/images/authbg.svg";
import authbg2 from "@/images/authimg2.svg";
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
    <main className="lg:bg-[#F9D206] min-h-screen flex  items-center justify-center gap-10 ">
      <div className="hidden lg:block transition-opacity duration-500 ease-in-out">
        <Image src={images[currentIndex]} alt="bg" />
      </div>
      <div className="bg-white border my-5 border-[#E8E8E8B2] p-8 lg:mr-12 rounded-[30px] w-full max-w-2xl">
        <button onClick={() => router.back()}>
          <BackIcon />
        </button>
        <div>
          <Link
            href="/"
            className="w-[70px] h-[70px] mx-auto flex items-center justify-center mb-10"
          >
            <Image
              src={logo}
              alt="logo"
              width={70}
              height={70}
              className="object-cover"
            />
          </Link>
          <div className="flex flex-col gap-8">
            <div className={`${center && "text-center"}`}>
              <h1 className="text-2xl font-bold mb-2.5">{title}</h1>
              <p className="text-xl text-[#565656]">{desc}</p>
            </div>

            <div>{children}</div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default AuthLayout;

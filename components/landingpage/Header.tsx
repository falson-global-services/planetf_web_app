"use client";
import Link from "next/link";
import React from "react";
import logo from "@/images/planetf_logo.svg";
import Image from "next/image";

type Props = {};

export const Header = (props: Props) => {
  const user = false;

  return (
    <nav className="w-11/12 mx-auto h-20 rounded-[200px] shadow-customShadow px-5 sticky top-0 bg-white z-10">
      <div className="flex justify-between items-center h-full">
        <Link href="/">
          <Image src={logo} alt="logo" />
        </Link>
        <div>
          {user ? (
            <div>my profile</div>
          ) : (
            <div className="flex items-center gap-6">
              <Link
                href="/login"
                className="w-fit bg-transparent text-[#222222] text-xl"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="bg-[#F9D206] w-fit rounded-[50px] py-4 px-6 text-[#222222] text-xl"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

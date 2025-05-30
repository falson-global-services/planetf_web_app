import React from "react";
import privacy from "@/images/privacy.svg";
import Image from "next/image";

type Props = {};

export const PrivacyHero = (props: Props) => {
  return (
    <section className="flex flex-col lg:flex-row items-center justify-between my-16 ">
      <div className="flex flex-col gap-10">
        <div>
          <h1 className="text-4xl md:text-6xl mb-4">Privacy Policy</h1>
          <p className="text-[#565656] text-xl">Last updated 20 August 2024</p>
        </div>
        <div className="flex items-center w-full bg-[#F7F7F7] border border-[#E8E8E8B2] my-10 lg:my-0">
          <input
            type="text"
            placeholder="Search any Topic"
            className="flex-1  rounded-l-lg py-2 px-3 focus:outline-none"
          />
          <button className="bg-[#164E63] text-white px-4 py-2 rounded-r-lg">
            →
          </button>
        </div>
      </div>
      <div className="">
        <Image src={privacy} alt="" />
      </div>
    </section>
  );
};

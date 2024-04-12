import CustomCard from "@/components/CustomCard";
import React from "react";
import { MdOutlineArrowRight } from "react-icons/md";

type Props = {};

const Help = (props: Props) => {
  return (
    <div className="w-full grid grid-cols-1 2xl:grid-cols-2 gap-7">
      <CustomCard className="w-full">
        <div className="flex items-center justify-between">
          <h4 className="text-3xl font-bold text-right">Call us</h4>
          <MdOutlineArrowRight size={30} />
        </div>
      </CustomCard>
      <CustomCard className="w-full">
        <div className="flex items-center justify-between">
          <h4 className="text-3xl font-bold text-right">Chat us on WhatsApp</h4>
          <MdOutlineArrowRight size={30} />
        </div>
      </CustomCard>
      <CustomCard className="w-full">
        <div className="flex items-center justify-between">
          <h4 className="text-3xl font-bold text-right">Send a mail</h4>
          <MdOutlineArrowRight size={30} />
        </div>
      </CustomCard>
      <CustomCard className="w-full">
        <div className="flex items-center justify-between">
          <h4 className="text-3xl font-bold text-right">
            follow us our social media
          </h4>
          <MdOutlineArrowRight size={30} />
        </div>
      </CustomCard>
      <CustomCard className="w-full">
        <div className="flex items-center justify-between">
          <h4 className="text-3xl font-bold text-right">FAQ</h4>
          <MdOutlineArrowRight size={30} />
        </div>
      </CustomCard>
      <CustomCard className="w-full">
        <div className="flex items-center justify-between">
          <h4 className="text-3xl font-bold text-right">Rate Us</h4>
          <MdOutlineArrowRight size={30} />
        </div>
      </CustomCard>
    </div>
  );
};

export default Help;

"use client"

import CustomCard from "@/components/CustomCard";
import { BASE_URL } from "@/utils/baseUrl";
import axios from "axios";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { MdOutlineArrowRight } from "react-icons/md";

type Props = {};

export interface Support {
  whatsapp: string;
  email: string;
  call: string;
}

const Help = (props: Props) => {

  const [support, setSupport] = useState<Support>();

  useEffect(() => {
    const fetchSuport = async () => {
      const response = await axios.get(`${BASE_URL}/support`);

      if (response?.data?.success === 1) {
        setSupport(response?.data?.data);
      } else {
        throw new Error(response?.data?.message);
      }
    };
    fetchSuport();
  }, []);

  const handleCallClick = () => {
    if (support?.call) {
      window.location.href = `tel:${support?.call}`;
    } else {
      console.error("Phone number not available");
    }
  };

  console.log(support, "datta");

  return (
    <div className="w-full grid grid-cols-1 xl:grid-cols-2 gap-7">
      <CustomCard className="w-full" onClick={handleCallClick}>
        <div className="flex items-center justify-between">
          <h4 className="text-3xl font-bold text-right">Call us</h4>
          <MdOutlineArrowRight size={30} />
        </div>
      </CustomCard>
      <CustomCard className="w-full">
        <div className="flex items-center justify-between">
          <a
            href={`https://wa.me/${support?.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {" "}
            {/* Anchor tag for WhatsApp */}
            <h4 className="text-3xl font-bold text-right">
              Chat us on WhatsApp
            </h4>
          </a>
          <MdOutlineArrowRight size={30} />
        </div>
      </CustomCard>
      <CustomCard className="w-full">
        <div className="flex items-center justify-between">
        <a
            href={`mailto:${support?.email}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {" "}
            {/* Anchor tag for WhatsApp */}
            <h4 className="text-3xl font-bold text-right">
              Send a mail
            </h4>
          </a>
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
        <Link href={`/user/help/faq`} className="flex items-center justify-between">
          <h4 className="text-3xl font-bold text-right">FAQ</h4>
          <MdOutlineArrowRight size={30} />
        </Link>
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

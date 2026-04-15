"use client";

import CustomCard from "@/components/CustomCard";
import { ScreenLoader } from "@/components/ScreenLoader";
import { BackButton } from "@/components/ui/BackButton";
import { CallIcon } from "@/icons/MessagingIcon";
import { FacebookIcon, TiktokIcon, WhatsappIcon } from "@/icons/SocialIcons";
import { XIcon } from "lucide-react";
import React, { useEffect, useState } from "react";
import { FaFacebook } from "react-icons/fa";
import { FaTiktok, FaWhatsapp, FaXTwitter } from "react-icons/fa6";
import { MdOutlineArrowRight, MdOutlineEmail } from "react-icons/md";
import { FcCallback } from "react-icons/fc";
import axios from "axios";

type Props = {};

export interface Support {
  value: string;
  name: string;
  id: string;
}

const SocialHandles = (props: Props) => {
  const [support, setSupport] = useState<Support[]>();
  const [loading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchSuport = async () => {
      setIsLoading(true);
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_PLANETF_API_V3}/support`
      );

      if (response?.data?.success === 1) {
        setSupport(response?.data?.data);
        setIsLoading(false);
      } else {
        setIsLoading(false);
        throw new Error(response?.data?.message);
      }
    };
    fetchSuport();
  }, []);

  if (loading) {
    return <ScreenLoader />;
  }
  return (
    <div className="flex flex-col gap-10 pb-16">
      <BackButton />
      <div className=" rounded-[10px]  w-full grid grid-cols-1 xl:grid-cols-2 gap-y-5 gap-x-8">
        {support?.map((sup: Support) => (
          <a
            key={sup?.id}
            href={`${
              sup?.name === "support_whatsapp"
                ? `https://wa.me/${sup?.value}`
                : sup?.name === "support_email"
                ? `mailto:${sup?.value}`
                : sup?.name === "support_call"
                ? `tel:${sup?.value}`
                : sup?.name === "support_twitter"
                ? `https://x.com/planetf_ng1?s=11&t=3ZNS95UUIBAkS5ZKl-NLGQ`
                : `${sup?.value}`
            } `}
            target="_blank"
            rel="noopener noreferrer"
          >
            <CustomCard
              key={sup?.id}
              className="w-full flex items-center justify-between !bg-white !text-[#164E63]"
            >
              <div className="flex items-center gap-5">
                {sup?.name === "support_fb" ? (
                  <FaFacebook size={32} color="#1877F2" />
                ) : sup?.name === "support_email" ? (
                  <MdOutlineEmail size={32} color="#1877F2" />
                ) : sup?.name === "support_whatsapp" ? (
                  <FaWhatsapp size={32} color="#1FAF38" />
                ) : sup?.name === "support_twitter" ? (
                  <FaXTwitter size={32} />
                ) : sup?.name === "support_tiktok" ? (
                  <FaTiktok size={32} />
                ) : sup?.name === "support_whatsapp_channel" ? (
                  <FaWhatsapp size={32} color="#1FAF38" />
                ) : sup?.name === "support_call" ? (
                  <FcCallback size={32} />
                ) : (
                  <TiktokIcon />
                )}

                <h4 className="text-2xl font-semibold text-right capitalize">
                  {sup?.name === "support_fb"
                    ? "Facebook"
                    : sup?.name === "support_tiktok"
                    ? "Tiktok"
                    : sup?.name === "support_whatsapp"
                    ? "WhatsApp"
                    : sup?.name === "support_twitter"
                    ? "Twitter"
                    : sup?.name === "support_email"
                    ? "Email"
                    : sup?.name === "support_whatsapp_channel"
                    ? "Whatsapp Channel"
                    : sup?.name === "support_call"
                    ? "Call"
                    : sup?.name}
                </h4>
              </div>

              <MdOutlineArrowRight size={30} />
            </CustomCard>
          </a>
        ))}
      </div>
    </div>
  );
};

export default SocialHandles;

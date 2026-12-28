"use client";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import logo from "@/images/planetf_logo.svg";
import facebook from "@/images/facebook.svg";
import tiktok from "@/images/tiktok.svg";
import whatsapp from "@/images/whatsap.svg";
import call from "@/images/call.png";
import mail from "@/images/gmail.svg";
import x from "@/images/x.svg";
import axios from "axios";
import { BULK_DATA_URL } from "@/utils/constants";

type Props = {};

export interface Support {
  value: string;
  name: string;
  id: string;
}

const services = [
  "Airtime",
  "Data",
  "Electricity",
  "Education",
  "Betting",
  "Auto buy",
  "Cable TV",
  "NIN",
  "E-Internet",
  "International Airtime",
  "Airtime 2 cash",
];

const companyLinks = ["Our team", "About us"];

export const Footer = (props: Props) => {
  const [support, setSupport] = useState<Support[]>();
  const [loading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchSupport = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_PLANETF_API_V3}/support`
        );

        if (response?.data?.success === 1) {
          setSupport(response?.data?.data);
        } else {
          throw new Error(response?.data?.message);
        }
      } catch (error) {
        console.error("Error fetching support data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSupport();
  }, []);

  return (
    <footer className="bg-[#083141] text-white py-10 lg:py-20 rounded-t-[32px] lg:rounded-[1px]">
      <div className="w-11/12 mx-auto grid grid-cols-1 md:grid-cols-4 gap-10">
        {/* Logo */}
        <div data-aos="fade-up" data-aos-delay="100">
          <Link href="/">
            <Image src={logo} alt="logo" />
          </Link>
        </div>

        {/* Services */}
        <div data-aos="fade-up" data-aos-delay="200">
          <h3 className="font-semibold mb-6">Services</h3>
          <ul className="grid grid-cols-2 text-sm text-gray-300">
            {services.map((item, idx) => (
              <li key={idx} className="hover:text-white cursor-pointer mb-5">
                {item}
              </li>
            ))}
            <li className="mb-5">
              <a
                href={BULK_DATA_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white cursor-pointer"
              >
                Bulk Data
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </div>

        {/* Company */}
        <div data-aos="fade-up" data-aos-delay="300">
          <h3 className="font-semibold mb-6">Company</h3>
          <ul className="text-sm text-gray-300">
            {companyLinks.map((link, idx) => (
              <li key={idx} className="hover:text-white cursor-pointer mb-5">
                {link}
              </li>
            ))}
          </ul>
        </div>

        {/* Socials */}
        <section id="contact" data-aos="fade-up" data-aos-delay="400">
          <h3 className="font-semibold mb-6">Socials</h3>
          <ul className="text-sm text-gray-300">
            {support?.map((sup: Support) => (
              <a
                key={sup?.id}
                href={
                  sup?.name === "support_whatsapp"
                    ? `https://wa.me/${sup?.value}`
                    : sup?.name === "support_email"
                    ? `mailto:${sup?.value}`
                    : sup?.name === "support_call"
                    ? `tel:${sup?.value}`
                    : sup?.name === "support_twitter"
                    ? `https://x.com/planetf_ng1?s=11&t=3ZNS95UUIBAkS5ZKl-NLGQ`
                    : `${sup?.value}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-white cursor-pointer mb-5"
              >
                <Image
                  src={
                    sup?.name === "support_fb"
                      ? facebook
                      : sup?.name === "support_tiktok"
                      ? tiktok
                      : sup?.name === "support_twitter"
                      ? x
                      : sup?.name === "support_whatsapp"
                      ? whatsapp
                      : sup?.name === "support_whatsapp_channel"
                      ? whatsapp
                      : sup?.name === "support_call"
                      ? call
                      : sup?.name === "support_email"
                      ? mail
                      : ""
                  }
                  alt="icon"
                  width={24}
                  height={24}
                  className="w-6 h-6 object-cover rounded-full"
                />
                <span className="text-sm text-[#FDFDFD]">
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
                </span>
              </a>
            ))}
          </ul>
        </section>
      </div>

      {/* Newsletter */}
      <div
        className="mt-10 text-center"
        data-aos="fade-up"
        data-aos-delay="500"
      >
        <h4 className="text-2xl font-semibold mb-1">Join our newsletter</h4>
        <p className="text-sm text-gray-400 mb-4">
          Keep up to date with everything Reflect
        </p>
        <div className="flex justify-center items-center gap-2 max-w-md mx-auto">
          <input
            type="email"
            placeholder="Enter your email"
            className="w-full px-4 py-2 border border-[#F3EEFF1A] rounded-[8px] bg-transparent text-white focus:outline-none"
          />
          <button className="px-4 py-2 border border-[#F3EEFF1A] rounded-[8px] text-white hover:bg-opacity-90">
            Subscribe
          </button>
        </div>
      </div>

      {/* Footer bottom */}
      <div
        className="mt-10 text-center text-xs text-gray-400"
        data-aos="fade-up"
        data-aos-delay="600"
      >
        <p className="mb-2">
          © 2025 Falson Global Services (PlanetF). All rights reserved.
          <Link href="/privacy" className="text-yellow-400 ml-2">
            Privacy Policy
          </Link>{" "}
          ·
          <Link href="/terms" className="text-yellow-400 ml-1">
            Terms and Conditions
          </Link>
        </p>
        <p>
          All content on this website is the copyrighted work of Falson Global
          Services. Unauthorized use is prohibited.
        </p>
      </div>
    </footer>
  );
};

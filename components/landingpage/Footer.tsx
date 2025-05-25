"use client";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import logo from "@/images/planetf_logo.svg";
import facebook from "@/images/facebook.svg";
import insta from "@/images/insta.svg";
import tiktok from "@/images/tiktok.svg";
import x from "@/images/x.svg";
import youtube from "@/images/youtube.svg";

type Props = {};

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

const socials = [
  { name: "Facebook", icon: facebook },
  { name: "Tiktok", icon: tiktok },
  { name: "Instagram", icon: insta },
  { name: "X", icon: x },
  { name: "Youtube", icon: youtube },
];

export const Footer = (props: Props) => {
  return (
    <footer className="bg-[#083141] text-white py-10 lg:py-20 rounded-t-[32px] lg:rounded-[1px] ">
      <div className="w-11/12 mx-auto grid grid-cols-1 md:grid-cols-4 gap-10">
        <Link href="/">
          <Image src={logo} alt="logo" />
        </Link>

        {/* Services */}
        <div>
          <h3 className="font-semibold mb-6">Services</h3>
          <ul className="grid grid-cols-2  text-sm text-gray-300">
            {services.map((item, idx) => (
              <li key={idx} className="hover:text-white cursor-pointer mb-5">
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Company */}
        <div>
          <h3 className="font-semibold mb-6">Company</h3>
          <ul className=" text-sm text-gray-300">
            {companyLinks.map((link, idx) => (
              <li key={idx} className="hover:text-white cursor-pointer mb-5">
                {link}
              </li>
            ))}
          </ul>
        </div>

        {/* Socials */}
        <div>
          <h3 className="font-semibold mb-6">Socials</h3>
          <ul className=" text-sm text-gray-300">
            {socials.map((social, idx) => (
              <li
                key={idx}
                className="flex items-center gap-2 hover:text-white cursor-pointer mb-5"
              >
                <Image src={social?.icon} alt="icon" /> {social.name}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Newsletter */}
      <div className="mt-10 text-center">
        <h4 className="text-2xl font-semibold mb-1">Join our newsletter</h4>
        <p className="text-sm text-gray-400 mb-4">
          Keep up to date with everything Reflect
        </p>
        <div className="flex justify-center items-center gap-2 max-w-md mx-auto">
          <input
            type="email"
            placeholder="Enter your email"
            className="w-full px-4 py-2  border border-[#F3EEFF1A] rounded-[8px] bg-transparent text-white focus:outline-none"
          />
          <button className="px-4 py-2 border border-[#F3EEFF1A] rounded-[8px]  text-white hover:bg-opacity-90">
            Subscribe
          </button>
        </div>
      </div>

      {/* Footer bottom */}
      <div className="mt-10 text-center text-xs text-gray-400">
        <p className="mb-2">
          © 2025 Falson Global Services(PlanetF). All rights reserved.
          <span className="text-yellow-400 ml-2">Privacy Policy</span> ·
          <span className="text-yellow-400 ml-1">Terms of Conditions</span>
        </p>
        <p>
          All content on this website is the copyrighted work of Falson Global
          Services. Unauthorized use is prohibited.
        </p>
      </div>
    </footer>
  );
};

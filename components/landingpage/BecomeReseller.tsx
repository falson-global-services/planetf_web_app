"use client";
import React from "react";
import Link from "next/link";

import {
  AccessIcon,
  EvaluateIcon,
  IntegrationIcon,
  LunchIcon,
  RegistrationIcon,
  SupportIcon,
  TestingIcon,
} from "@/icons/ResellerIcon";

type Props = {};

const servicesData = [
  {
    id: 1,
    icon: RegistrationIcon,
    title: "Registration",
    description:
      "Visit our website, fill out the registration form, and our team will be in touch with you.",
  },
  {
    id: 2,
    icon: EvaluateIcon,
    title: "Evaluation & Approval",
    description:
      "Our team will assess your application to ensure compatibility with our program.",
  },
  {
    id: 3,
    icon: AccessIcon,
    title: "API Access",
    description:
      "Review the API documentation to understand the endpoints, request methods, and data structures.",
  },
  {
    id: 4,
    icon: IntegrationIcon,
    title: "Integration",
    description: "Develop your platform or app to incorporate our API.",
  },
  {
    id: 5,
    icon: TestingIcon,
    title: "Testing",
    description: "Ensure that payment transactions are processed accurately.",
  },
  {
    id: 6,
    icon: LunchIcon,
    title: "Lunch",
    description:
      "Perform testing to validate the API integration. Ensure that payment transactions are processed accurately.",
  },
  {
    id: 7,
    icon: SupportIcon,
    title: "Support",
    description:
      "Regularly monitor the service to ensure its continued functionality and user satisfaction.",
  },
];

export const BecomeReseller = (props: Props) => {
  return (
    <section className="bg-white lg:border border-[#E8E8E8B2] py-12 lg:py-24 my-10 mx-5 rounded-[30px]">
      <div
        className="text-center mb-8 max-w-4xl mx-auto"
        data-aos="fade-up"
        data-aos-delay="100"
      >
        <h1 className="text-[#222222] text-2xl md:text-4xl mb-4">
          Become a Reseller and Connect to Our API.
        </h1>
        <p className="text-sm md:text-xl text-[#A4A4A4]">
          Join our reseller program and connect to our API for seamless
          integration. This step-by-step guide will walk you through the
          process.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-y-10 lg:gap-x-8 lg:gap-y-16 max-w-6xl mx-auto">
        {servicesData.map((ser, index) => {
          const Icon = ser.icon;
          return (
            <div
              key={ser.id}
              className="flex flex-col justify-between gap-3"
              data-aos="fade-up"
              data-aos-delay={`${index * 100 + 100}`}
            >
              <Icon />
              <h1 className="text-base font-medium text-[#222222]">
                {ser.title}
              </h1>
              <p className="text-base text-[#7F7F7F]">{ser.description}</p>
            </div>
          );
        })}
      </div>

      <div
        className="flex items-center justify-center mt-4 lg:mt-12"
        data-aos="zoom-in"
        data-aos-delay="200"
      >
        <Link
          href="https://documenter.getpostman.com/view/9781740/UzXKWymx"
          target="_blank"
          className="bg-[#F9D206] py-4 px-7 rounded-[50px] text-[#222222]"
        >
          Our API Documentation
        </Link>
      </div>
    </section>
  );
};

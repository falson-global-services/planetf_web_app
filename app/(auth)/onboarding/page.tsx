"use client";
import AuthLayout from "@/components/AuthLayout";
import { SupportIcon } from "@/icons/BackIcon";
import { BASE_URL } from "@/utils/baseUrl";
import axios from "axios";
import Link from "next/link";
import React, { useEffect, useState } from "react";

export interface Support {
  email: string;
}

type Props = {};

const Onboarding = (props: Props) => {
  const [support, setSupport] = useState<Support>({ email: "" });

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

  return (
    <AuthLayout
      title="Welcome to Planet-F"
      desc="Simplify your bills and subscriptions, and send gifts to the people you love. To get started, please sign in to your account or create a new one."
      center
    >
      <div className="flex flex-col gap-4">
        <Link
          href="/register"
          className="bg-[#164E63] text-white border rounded-lg h-[68px] flex items-center justify-center font-bold text-xl"
        >
          Create Your Account
        </Link>
        <Link
          href="/login"
          className="bg-white text-[#164E63] border border-[#164E63] rounded-lg h-[68px] flex items-center justify-center font-bold text-xl"
        >
          Login
        </Link>
      </div>

      <div>
        <a
          href={`mailto:${support?.email}`}
          className="flex flex-col gap-3 items-end my-12"
        >
          <h1 className="text-lg">You need help?</h1>
          <SupportIcon />
        </a>
      </div>
    </AuthLayout>
  );
};

export default Onboarding;

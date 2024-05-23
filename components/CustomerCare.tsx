"use client";
import { CallIcon, MailIcon, MessagingIcon, WhatsapIcon } from "@/icons/MessagingIcon";
import { BASE_URL } from "@/utils/baseUrl";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { axiosInstance } from "@/lib/axios";

type Props = {};

export interface Support {
  email: string;
  call: string;
  whatsapp: string;
}

export const CustomerCare = (props: Props) => {
  const [support, setSupport] = useState<Support>();
  const [loading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchSuport = async () => {
      setIsLoading(true);
      const response = await axiosInstance.get(`/support`);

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

  console.log(support, "sup");

  return (
    <div className="flex flex-col items-center gap-3">
      <Popover>
        <PopoverTrigger asChild>
          <Button className="bg-[#164E63] rounded-full w-16 h-16 hover:bg-[#164E63]/70">
            <MessagingIcon />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-60 bg-slate-100  border-none shadow-none">
          <div className="flex items-center gap-5">
            <a
              href={`mailto:${support?.email}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MailIcon />
            </a>
            <a
              href={`https://wa.me/${support?.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsapIcon />
            </a>
            <a href={`tel:${support?.call}`}>
              <CallIcon />
            </a>
          </div>
        </PopoverContent>
      </Popover>
      <p>Hi👋! Ask us anything</p>
    </div>
  );
};

"use client";
import { ScreenLoader } from "@/components/ScreenLoader";
import { useGetFaq } from "@/hooks/queries/useGetFaq";
import React from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FaqData } from "@/types/auth";
import { ArrowBack } from "@/icons/Arrows";
import { BackButton } from "@/components/ui/BackButton";

type Props = {};

const FAQ = (props: Props) => {
  const { data, isPending } = useGetFaq();

  if (isPending) {
    return <ScreenLoader />;
  }

  return (
    <div className="flex flex-col  gap-10 pb-16 ">
      <BackButton />
      <Accordion
        type="single"
        collapsible
        className=" flex flex-col gap-5 w-full mx-auto rounded-[10px] px-5 py-8 bg-white  "
      >
        <h1 className="text-3xl font-semibold text-[#163e63]">FAQ</h1>
        {data?.map((item) => (
          <AccordionItem key={item?.id} value={`${item?.id}`}>
            <AccordionTrigger className="text-[#163e63] font-semibold text-xl ">
              {item?.title}
            </AccordionTrigger>
            <AccordionContent className="text-[#163e63] text-sm">
              {item?.content}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
};

export default FAQ;

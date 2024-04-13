"use client";
import { ScreenLoader } from "@/components/ScreenLoader";
import { useGetFaq } from "@/hooks/queries/useGetFaq";
import React from "react";

type Props = {};

const FAQ = (props: Props) => {
  const { data, isPending } = useGetFaq();
  console.log(data, "yydys");

  if (isPending) {
    return <ScreenLoader />;
  }

  return <div>FAQ</div>;
};

export default FAQ;

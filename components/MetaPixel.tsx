"use client";

import { track } from "@/utils/pixel";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

export const MetaPixel = () => {
  const pathname = usePathname();
  useEffect(() => track("PageView"), [pathname]);
  return null;
};

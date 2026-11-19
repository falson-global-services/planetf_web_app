"use client";

import ProtectedRoutes from "@/components/ProtectedRoutes";
import { BuyTvForm } from "@/components/tv/BuyTvForm";

const BuyTV = () => (
  <ProtectedRoutes>
    <BuyTvForm />
  </ProtectedRoutes>
);

export default BuyTV;

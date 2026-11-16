"use client";

import ProtectedRoutes from "@/components/ProtectedRoutes";
import { BuyDataForm } from "@/components/data/BuyDataForm";

const BuyData = () => (
  <ProtectedRoutes>
    <BuyDataForm />
  </ProtectedRoutes>
);

export default BuyData;

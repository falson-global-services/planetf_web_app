"use client";

import ProtectedRoutes from "@/components/ProtectedRoutes";
import { BuyAirtimeForm } from "@/components/airtime/BuyAirtimeForm";

const BuyAirtime = () => (
  <ProtectedRoutes>
    <BuyAirtimeForm />
  </ProtectedRoutes>
);

export default BuyAirtime;

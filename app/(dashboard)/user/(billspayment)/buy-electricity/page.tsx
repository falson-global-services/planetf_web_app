"use client";

import ProtectedRoutes from "@/components/ProtectedRoutes";
import { BuyElectricityForm } from "@/components/electricity/BuyElectricityForm";

const BuyElectricity = () => (
  <ProtectedRoutes>
    <BuyElectricityForm />
  </ProtectedRoutes>
);

export default BuyElectricity;

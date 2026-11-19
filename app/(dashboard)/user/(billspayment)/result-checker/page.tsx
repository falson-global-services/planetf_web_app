"use client";

import ProtectedRoutes from "@/components/ProtectedRoutes";
import { BuyResultCheckerForm } from "@/components/result-checker/BuyResultCheckerForm";

const ResultChecker = () => (
  <ProtectedRoutes>
    <BuyResultCheckerForm />
  </ProtectedRoutes>
);

export default ResultChecker;

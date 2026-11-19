"use client";

import ProtectedRoutes from "@/components/ProtectedRoutes";
import { BizVerificationForm } from "@/components/biz/BizVerificationForm";

const BizVerification = () => (
  <ProtectedRoutes>
    <BizVerificationForm />
  </ProtectedRoutes>
);

export default BizVerification;

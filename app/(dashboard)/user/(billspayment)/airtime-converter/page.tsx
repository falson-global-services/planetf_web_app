"use client";

import ProtectedRoutes from "@/components/ProtectedRoutes";
import { ConvertAirtimeForm } from "@/components/airtime-converter/ConvertAirtimeForm";

const AirtimeConverter = () => (
  <ProtectedRoutes>
    <ConvertAirtimeForm />
  </ProtectedRoutes>
);

export default AirtimeConverter;

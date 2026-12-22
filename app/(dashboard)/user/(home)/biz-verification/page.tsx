"use client";

import { BizService } from "@/components/services/BizService";
import { ServiceDialog } from "@/components/services/ServiceDialog";

export default function BizVerification() {
  return <ServiceDialog title="Check a business" need="other">{() => <BizService />}</ServiceDialog>;
}

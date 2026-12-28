"use client";

import { NumberService } from "@/components/services/NumberService";
import { ServiceDialog } from "@/components/services/ServiceDialog";

export default function BuyNumber() {
  return <ServiceDialog title="Virtual number">{() => <NumberService />}</ServiceDialog>;
}

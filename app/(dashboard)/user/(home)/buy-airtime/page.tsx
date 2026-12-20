"use client";

import { AirtimeService } from "@/components/services/AirtimeService";
import { ServiceDialog } from "@/components/services/ServiceDialog";

export default function BuyAirtime() {
  return <ServiceDialog title="Buy airtime">{() => <AirtimeService />}</ServiceDialog>;
}

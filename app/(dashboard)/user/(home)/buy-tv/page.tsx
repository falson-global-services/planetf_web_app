"use client";

import { TvService } from "@/components/services/TvService";
import { ServiceDialog } from "@/components/services/ServiceDialog";

export default function BuyTv() {
  return <ServiceDialog title="TV">{() => <TvService />}</ServiceDialog>;
}

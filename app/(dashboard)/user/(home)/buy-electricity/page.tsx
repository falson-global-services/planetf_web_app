"use client";

import { ElectricityService } from "@/components/services/ElectricityService";
import { ServiceDialog } from "@/components/services/ServiceDialog";

export default function BuyElectricity() {
  return <ServiceDialog title="Electricity">{(user) => <ElectricityService user={user} />}</ServiceDialog>;
}

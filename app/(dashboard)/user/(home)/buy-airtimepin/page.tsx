"use client";

import { EpinService } from "@/components/services/EpinService";
import { ServiceDialog } from "@/components/services/ServiceDialog";

export default function BuyEpins() {
  return <ServiceDialog title="Print E-Pins" need="other">{(user) => <EpinService user={user} />}</ServiceDialog>;
}

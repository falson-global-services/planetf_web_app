"use client";

import { CashService } from "@/components/services/CashService";
import { ServiceDialog } from "@/components/services/ServiceDialog";

export default function AirtimeToCash() {
  return <ServiceDialog title="Airtime to Cash" need="bvn">{(user) => <CashService user={user} />}</ServiceDialog>;
}

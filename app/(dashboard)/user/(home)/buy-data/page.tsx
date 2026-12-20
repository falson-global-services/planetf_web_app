"use client";

import { DataService } from "@/components/services/DataService";
import { ServiceDialog } from "@/components/services/ServiceDialog";

export default function BuyData() {
  return <ServiceDialog title="Buy data">{(user) => <DataService user={user} />}</ServiceDialog>;
}

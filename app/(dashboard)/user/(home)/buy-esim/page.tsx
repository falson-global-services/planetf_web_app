"use client";

import { EsimService } from "@/components/services/EsimService";
import { ServiceDialog } from "@/components/services/ServiceDialog";

export default function BuyEsim() {
  return (
    <ServiceDialog title="Buy an eSIM" need="other">
      {() => <EsimService />}
    </ServiceDialog>
  );
}

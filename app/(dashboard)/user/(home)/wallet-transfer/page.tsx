"use client";

import { TransferService } from "@/components/services/TransferService";
import { ServiceDialog } from "@/components/services/ServiceDialog";

export default function WalletTransfer() {
  return <ServiceDialog title="Transfer" need="bvn-or-nin">{(user) => <TransferService user={user} />}</ServiceDialog>;
}

"use client";

import { Card, Chevron, IconTile, Row } from "@/components/calm/ui";
import { UserProfile } from "@/types/auth";
import { MailWarning, ShieldAlert } from "lucide-react";

/** What the customer must do before anything else: KYC when it is required, and an unverified email. Top of home. */
export const AccountChecks = ({ user }: { user: UserProfile }) => {
  const me = user.user;
  const kyc = me?.kyc_required == 1;
  const email = me?.email_valid == 0;
  if (!kyc && !email) return null;

  return (
    <Card flush className="!border-[#E8C46A] !bg-[#FFFBF0] [&>*+*]:border-t [&>*+*]:border-[#F0DFAE]">
      {kyc && (
        <Row
          wrap
          href="/user/kyc"
          lead={<IconTile icon={ShieldAlert} className="!bg-[#FFF0C7] !text-[#8A5A00]" />}
          title="Verify your identity to keep using PlanetF"
          sub={me?.kyc_reason?.replace(/\s*Go to Settings > KYC\.?\s*$/, "") || "Please verify your identity (KYC). It takes a few minutes."}
          end={<Chevron />}
        />
      )}
      {email && (
        <Row
          wrap
          href="/email-verify"
          lead={<IconTile icon={MailWarning} className="!bg-[#FFF0C7] !text-[#8A5A00]" />}
          title="Verify your email"
          sub="We'll send a code to your email. It keeps your account safe."
          end={<Chevron />}
        />
      )}
    </Card>
  );
};

"use client";

import { Card, Chevron, IconTile, Row } from "@/components/calm/ui";
import { UserProfile } from "@/types/auth";
import { Landmark, MailWarning, ScanFace, ShieldAlert } from "lucide-react";

/** What the customer must do before anything else: KYC when it is required, a missing BVN, and an unverified email. Top of home. */
export const AccountChecks = ({ user }: { user: UserProfile }) => {
  const me = user.user;
  const kyc = me?.kyc_required == 1;
  const face = me?.face_check_message;
  const addBvn = !kyc && me?.add_bvn == 1;
  const email = me?.email_valid == 0;
  if (!kyc && !face && !addBvn && !email) return null;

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
      {face && (
        <Row wrap href="/user/kyc" lead={<IconTile icon={ScanFace} className="!bg-[#FFF0C7] !text-[#8A5A00]" />} title="Your face check" sub={face} end={<Chevron />} />
      )}
      {addBvn && (
        <Row
          wrap
          href="/user/kyc"
          lead={<IconTile icon={Landmark} className="!bg-[#FFF0C7] !text-[#8A5A00]" />}
          title="Add your BVN"
          sub={me?.bvn_needed == 1 ? "It opens every service and gets you more bank accounts for adding money." : "It gets you more bank accounts for adding money."}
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

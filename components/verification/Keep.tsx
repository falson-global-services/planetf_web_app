"use client";

import { EmailCode } from "@/components/verification/EmailCode";
import { EmailVerification } from "@/components/verification/EmailVerification";
import { useSearchParams } from "next/navigation";

type Props = {};

const VerifyEmail = (props: Props) => {
  const searchParams = useSearchParams();
  const desc = searchParams.get("cat");
  return (
    <div>
      {desc === "user-email" && <EmailVerification />}
      {desc === "code" && <EmailCode />}
    </div>
  );
};

export default VerifyEmail;

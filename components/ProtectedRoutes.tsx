"use client";

import { useUser } from "@/hooks/auth/useUser";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

type Props = {
  children: React.ReactNode;
};

const ProtectedRoutes = ({ children }: Props) => {
  const { data: user } = useUser();
  const router = useRouter();

  useEffect(() => {
    const kyc_update = user?.others?.force_kyc_update;

    if (kyc_update === "1") {
      Swal.fire({
        title: "Account Restricted",
        html: "Your account was restricted based on CBN requirement. Kindly update your info to continue enjoying PlanetF services.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Update Info",
        allowOutsideClick: false,
      }).then((result) => {
        if (result.isConfirmed) {
          router.push("/kyc-verify");
        } else if (result.dismiss === Swal.DismissReason.cancel) {
          router.back();
        }
      });
    }
  }, [user, router]);

  return <>{children}</>;
};

export default ProtectedRoutes;

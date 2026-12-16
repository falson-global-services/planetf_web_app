import { useUser } from "@/hooks/auth/useUser";
import { useRouter } from "next/navigation";
import React from "react";
import Swal from "sweetalert2";
import { TRANSFER_URL } from "./menu";

/** Put on links to the products: people without KYC are asked for it before the transfer page. */
export const useTransferCheck = () => {
  const { data: user } = useUser();
  const router = useRouter();

  return (event: React.MouseEvent, url: string) => {
    if (url !== TRANSFER_URL || !user || user.user?.bvn || user.user?.nin) return;
    event.preventDefault();
    Swal.fire({
      title: "Complete your KYC first",
      text: "You need it to move money from your wallet, bonus or commission.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Complete KYC",
      confirmButtonColor: "#164E63",
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) router.push("/kyc");
    });
  };
};

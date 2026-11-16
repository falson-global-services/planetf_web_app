import Image from "next/image";
import Modal from "react-modal";
import clsx from "clsx";
import CustomButton from "@/components/Form/CustomButton";
import { Spinner } from "@/components/Spinner";
import { formatAmount } from "@/utils/formatNumber";
import { getNetworkImage } from "@/utils/data/networks";
import type { DataPlan } from "@/types/data";

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-center justify-between gap-4 pb-2 border-b-2">
    <p>{label}</p>
    <span className="text-[#164e63] text-right break-all">{children}</span>
  </div>
);

type Props = {
  isOpen: boolean;
  onClose: () => void;
  plan: DataPlan | null;
  recipients: string[];
  isSubmitting: boolean;
  onConfirm: () => void;
};

export const ConfirmDataModal = ({
  isOpen,
  onClose,
  plan,
  recipients,
  isSubmitting,
  onConfirm,
}: Props) => {
  const unitPrice = Number(plan?.price ?? 0) || 0;
  const total = unitPrice * recipients.length;
  const networkImage = getNetworkImage(plan?.network);

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onClose}
      ariaHideApp={false}
      shouldCloseOnOverlayClick
      shouldCloseOnEsc
      contentLabel="Confirm data purchase"
      overlayClassName="fixed inset-0 bg-[#00000070] outline-none transition-all ease-in-out duration-500 z-[999]"
      className="w-full h-full flex items-center justify-center px-4"
    >
      <div className="bg-white rounded-2xl px-5 py-6 sm:px-8 sm:py-8 flex flex-col gap-4 sm:gap-6 w-full sm:w-11/12 lg:w-[50%] max-h-[90dvh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h1 className="text-xl sm:text-2xl font-bold">Data Top-Up</h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-sm font-bold text-white flex justify-center items-center w-10 h-10 bg-[#164e63] rounded-full shrink-0"
          >
            X
          </button>
        </div>

        <Row label="Network Provider:">
          {networkImage ? (
            <Image src={networkImage} alt={plan?.network ?? ""} width={42} height={42} />
          ) : (
            plan?.network
          )}
        </Row>
        <Row label="Plan:">{plan?.name}</Row>
        <Row label="Total Amount:">₦{formatAmount(total)}</Row>
        <Row label="Recipient Numbers:">{recipients.join(", ")}</Row>

        <div className="w-full sm:w-1/2 sm:mx-auto mt-2">
          <CustomButton
            onClick={onConfirm}
            className={clsx(
              "bg-[#164e63] border border-[#164e63] w-full text-white hover:opacity-80",
              { "opacity-70 cursor-not-allowed": isSubmitting },
            )}
            disabled={isSubmitting}
          >
            {isSubmitting ? <Spinner /> : "Buy Data"}
          </CustomButton>
        </div>
      </div>
    </Modal>
  );
};

import Image from "next/image";
import React from "react";
import Modal from "react-modal";
import mtnImage from "@/images/mtn.png";
import gloImage from "@/images/glo.png";
import airtelImage from "@/images/airtel.png";
import mobileImage from "@/images/9mobile.png";
import { formatAmount } from "@/utils/formatNumber";
import CustomButton from "@/components/Form/CustomButton";
import clsx from "clsx";
import { Spinner } from "./Spinner";

const customStyles: Modal.Styles = {
  overlay: {
    position: "fixed",
    top: 0,
    right: 0,
    bottom: 0,
    opacity: "1",
  },
  content: {
    borderRadius: "10px",
    top: "50%",
    left: "50%",
    right: "auto",
    bottom: "50%",
    marginRight: "-50%",
    opacity: "1",
  },
};

type Props = {
  isOpen: boolean;
  closeModal: () => void;
  formData: any;
  isLoading: boolean;
  isPending?: boolean;
  handleBuyAirtimePin: any;
};

const EpinModal = ({
  isOpen,
  closeModal,
  formData,
  isLoading,
  isPending,
  handleBuyAirtimePin,
}: Props) => {
  return (
    <div>
      {isOpen && (
        <Modal
          isOpen={isOpen}
          onRequestClose={closeModal}
          style={customStyles}
          ariaHideApp={false}
          shouldCloseOnOverlayClick={true}
          shouldCloseOnEsc={true}
          contentLabel="Start Project Modal"
          overlayClassName={`inset-0 bg-[#00000070] outline-none transition-all ease-in-out duration-500 z-[999]`}
          className="w-full h-full flex items-center justify-center"
        >
          <div className="bg-white px-10 py-10 flex flex-col gap-10 w-11/12 lg:w-[50%]">
            <div className="flex justify-between">
              <h1 className="text-2xl font-bold">Airtime Pin</h1>
              <button
                type="button"
                onClick={closeModal}
                className=" text-lg text-white flex justify-center items-center w-10 h-10 bg-[#164e63] rounded-full"
              >
                X
              </button>
            </div>

            <div className="flex items-center justify-between pb-2 border-b-2">
              <p>Network Provider: </p>
              {/* <span className="text-[#164e63] uppercase">{`${formData?.provider} `}</span> */}
              {formData?.network == "mtn" ? (
                <Image
                  src={mtnImage}
                  alt={formData?.network}
                  width={42}
                  height={42}
                />
              ) : formData?.network == "glo" ? (
                <Image
                  src={gloImage}
                  alt={formData?.network}
                  width={42}
                  height={42}
                />
              ) : formData?.network == "airtel" ? (
                <Image
                  src={airtelImage}
                  alt={formData?.network}
                  width={42}
                  height={42}
                />
              ) : (
                <Image
                  src={mobileImage}
                  alt={`${formData?.network}`}
                  width={42}
                  height={42}
                />
              )}
            </div>

            <div className="flex items-center justify-between pb-2 border-b-2">
              <p>Amount: </p>

              <span className="text-[#164e63]">
                ₦{formatAmount(formData?.amount || 0)}
              </span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b-2">
              <p>Quantity: </p>
              <span className="text-[#164e63]">
                <span className="text-[#164e63]">{formData?.quantity}</span>
              </span>
            </div>

            <div className="w-1/2 mx-auto">
              <CustomButton
                onClick={() => {
                  if (formData) {
                    handleBuyAirtimePin(formData);
                  }
                }}
                className={clsx({
                  "bg-[#164e63] border border-[#164e63] mx-auto text-white hover:opacity-80":
                    true,
                  "opacity-70 cursor-not-allowed": isPending,
                })}
                disabled={isPending || isLoading}
              >
                {isPending ? <Spinner /> : "Buy Airtime Pin"}
              </CustomButton>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default EpinModal;

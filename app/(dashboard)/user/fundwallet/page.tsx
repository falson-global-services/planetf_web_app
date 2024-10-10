"use client";

import { ScreenLoader } from "@/components/ScreenLoader";
import React, { useEffect, useState } from "react";
import { FiRefreshCcw } from "react-icons/fi";
import { toast } from "react-toastify";
import { CopyToClipboard } from "react-copy-to-clipboard";
import { useFlutterwave, closePaymentModal } from "flutterwave-react-v3";
import { IoWalletOutline } from "react-icons/io5";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import Modal from "react-modal";
import { useModal } from "@/context/useModal";
import Paystack from "@/images/Paystack_Logo.png";
import Flutter from "@/images/flutter.svg";
import Monify from "@/images/monify.svg";
import budpay from "@/images/BudPay-Logo3.png";
import Image from "next/image";
import { useUser } from "@/hooks/auth/useUser";
import { usePaystackPayment } from "react-paystack";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/Spinner";
import { BudPayButton, closeBudPayPaymentModal } from "budpay-react-v2";
import { ReadOnlyTextInput } from "@/components/Form/TextInput";
import { ArrowRight } from "lucide-react";
import { CiCreditCard2 } from "react-icons/ci";
import wema from "@/images/wemab.jpg";
import sterling from "@/images/sterling.png";
import moniepoint from "@/images/moniepoint.png";
import safehaven from "@/images/safehaven.jpg";
import netbank from "@/images/netb.png";
import premiumbank from "@/images/premiumbank.jpg";
import creditCard from "@/images/cardbg.png";
import { RWebShare } from "react-web-share";
import FundingTransactions from "@/components/Transactions/FundingTransactions";
import { getVirtualacount } from "@/query/getVirtualaccounts";

type Props = {};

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

type Account = {
  id: any;
  bank_name: string;
  account_number: string;
  account_name: string;
  provider: string;
  monnify_funding_charges: string;
};

const Fundwallet = (props: Props) => {
  const [accounts, setAccounts] = useState<Account[] | null>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedText, setCopiedText] = useState<Array<string>>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<string | null>(null);
  const [amount, setAmount] = useState<number>(0);
  const [isAmountValid, setIsAmountValid] = useState<boolean>(true);
  const [paymentLoading, setPaymentLoading] = useState<boolean>(false);

  const { data: user } = useUser();

  const router = useRouter();

  const openModal = () => {
    setIsOpen(true);
  };

  const openPaymentsModal = () => {
    setIsPaymentOpen(true);
  };

  const closePaymentsModal = () => {
    setIsPaymentOpen(false);
  };

  const closeModal = () => {
    setIsOpen(false);
  };

  const onCopy = (index: number) => {
    const newCopiedText = [...copiedText];
    newCopiedText[index] = "Copied!";

    setTimeout(() => {
      newCopiedText[index] = "Copy";
      setCopiedText([...newCopiedText]);
    }, 5000);

    Swal.fire({
      icon: "success",
      title: "Copied!",
      showConfirmButton: false,
      timer: 1500,
    });
  };

  useEffect(() => {
    const fetchirtualData = async () => {
      setIsLoading(true);
      try {
        const data = await getVirtualacount();

        setCopiedText(new Array(data?.data?.length).fill("Copy"));

        setAccounts(data?.data);
        setIsLoading(false);
      } catch (error: any) {
        toast.error(error);
        setIsLoading(false);
      }
    };
    fetchirtualData();
  }, []);

  const handleSelectPayment = (payment: string) => {
    setSelectedPayment(payment);
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setAmount(value);
    setIsAmountValid(!isNaN(value));
  };

  const config = {
    public_key: `FLWPUBK_TEST-63cb99c4591abd2f329bd34193a31eb2-X`,
    tx_ref: `${Date.now()}`,
    amount: amount,
    currency: "NGN",
    payment_options: "card,mobilemoney,ussd",
    customer: {
      email: `${user?.user?.email}`,
      phone_number: `${user?.user.phoneno}`,
      name: `${user?.user?.user_name}`,
    },
    meta: {
      transactionId: Date.now().toString(),
      transactionTypes: "PAYMENT",
      amount: amount,
      userId: user?._id,
    },
    customizations: {
      title: "PlanetF",
      description: "Funding Account",
      logo: "https://public-files-paystack-prod.s3.eu-west-1.amazonaws.com/integration-logos/TIVCK4thz5y5Xfq76dvc.com/4403291/7418/v/450/depositphotos_74189661-stock-illustration-online-shop-log.jpg",
    },
  };

  const handleFlutterPayment = useFlutterwave(config);

  const handleFlutterwavePayment = () => {
    setPaymentLoading(true);
    if (amount > 0) {
      handleFlutterPayment({
        callback: async (response) => {
          console.log(response, "flutter payment success");

          // Handle the payment success case and show a confirmation message
          if (response?.status === "successful") {
            router.push("/user");
          }

          closePaymentModal();
        },
        onClose: () => {
          console.log("Payment modal closed");
          router.push("/user/fundwallet");
          closeModal();
        },
      });
    }
    setIsAmountValid(false);
    setPaymentLoading(false);
  };

  const paystackConfig = {
    reference: new Date().getTime().toString(),
    email: `${user?.user?.email}`,
    amount: amount * 100,
    publicKey: `pk_test_b987677881ebe03cc259505b4dbd30da70651f64`,
  };

  const onSuccess = (reference: string) => {
    console.log("Payment successful. Reference: ", reference);

    router.push("/user");
  };

  const onClose = () => {
    console.log("Payment closed.");
    router.push("/user/fundwallet");
  };

  const initializePayment = usePaystackPayment(paystackConfig);

  const handlePaystackPayment = () => {
    if (amount > 0) {
      initializePayment({
        ...paystackConfig,
        onSuccess: onSuccess,
        onClose: onClose,
      });
    }
    setIsAmountValid(false);
  };

  const handleMonifyPayment = () => {
    if (amount > 0) {
      // MonnifySDK.initialize({
      //   amount: amount,
      //   currency: "NGN",
      //   reference: new String(new Date().getTime()),
      //   customerFullName: `${user?.user?.user_name}`,
      //   customerEmail: `${user?.user?.email}`,
      //   apiKey: user?.payment?.fund_monnify_apikey,
      //   contractCode: user?.payment?.fund_monnify_contractcode,
      //   paymentDescription: "PlanetF Funding",
      //   metadata: {
      //     name: `${user?.user?.user_name}`,
      //   },
      //   // incomeSplitConfig: [
      //   //   {
      //   //     subAccountCode: "MFY_SUB_342113621921",
      //   //     feePercentage: 50,
      //   //     splitAmount: 1900,
      //   //     feeBearer: true,
      //   //   },
      //   //   {
      //   //     subAccountCode: "MFY_SUB_342113621922",
      //   //     feePercentage: 50,
      //   //     splitAmount: 2100,
      //   //     feeBearer: true,
      //   //   },
      //   // ],
      //   onLoadStart: () => {
      //     console.log("loading has started");
      //   },
      //   onLoadComplete: () => {
      //     console.log("SDK is UP");
      //   },
      //   onComplete: function (response: any) {
      //     //Implement what happens when the transaction is completed.
      //     console.log(response);
      //   },
      //   onClose: function (data: any) {
      //     //Implement what should happen when the modal is closed here
      //     console.log(data);
      //     router.push("/user");
      //   },
      // });
    }
    setIsAmountValid(false);
  };

  const budConfig = {
    api_key: `${user?.payment?.fund_budpay_secret}`,
    reference: new Date().getTime().toString(),
    email: `${user?.user?.email}`,
    amount: amount,
    first_name: `${user?.user?.user_name}`,
    last_name: `${user?.user?.user_name}`,
    phone: `${user?.user.phoneno}`,
    currency: "NGN",
  };

  const budPayConfig = {
    ...budConfig,
    text: "Pay with BudPay",
    btnSize: "medium", // small, medium, large
    callback_url: "localhost:3000",
    callback: function (response: { reference: string; status: string }) {
      closeBudPayPaymentModal(); // this will close the modal programmatically
      // this happens after the payment is completed successfully if callback_url is not provided
      alert(
        "Payment complete! Reference: " +
          response.reference +
          ", Status: " +
          response.status
      );
    },
    onClose: function (response: any) {
      console.log(response);
      alert("Transaction was not completed, window closed.");
    },
  };

  console.log(accounts, "sftyfsa");
  console.log(user?.payment, "user");

  if (isLoading) {
    return <ScreenLoader />;
  }

  return (
    <main>
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-[#222222] capitalize">
          Click on any preferred account below to copy your PlanetF account
          details.
        </h2>
        <span className="text-[#F13535] text-base font-medium">
          Note: Funding attracts different charges depending on the payment
          gateway.
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-9 gap-y-8  my-10 ">
        {accounts?.map((account) => (
          <div
            onClick={() => router.push(`/user/fundwallet/${account?.id}`)}
            key={account?.id}
            className="flex flex-col gap-6 py-3 lg:py-8  cursor-pointer bg-[#FDFDFD] rounded-lg px-3 hover:scale-105 transition"
          >
            <div className="flex items-center justify-between">
              <div className="w-16 h-16 rounded-full object-cover ">
                <Image
                  src={
                    account?.bank_name == "Sterling bank"
                      ? sterling
                      : account?.bank_name == "Wema bank"
                      ? wema
                      : account?.bank_name == "Wema Bank"
                      ? wema
                      : account?.bank_name == "Moniepoint Microfinance Bank"
                      ? moniepoint
                      : account?.bank_name == "SAFEHAVEN BANK"
                      ? safehaven
                      : account?.bank_name == "Premium Trust Bank"
                      ? premiumbank
                      : account?.bank_name == "NETBANK BANK"
                      ? netbank
                      : ""
                  }
                  alt="funding bank"
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
              <h1 className="text-sm  font-medium ">{account?.bank_name}</h1>
              <ArrowRight />
            </div>
            {/* <span className="text-[#F13535]  text-center">
              {account?.provider === "monnify"
                ? `₦${user?.payment?.monnify_funding_charges} charge is applicable`
                : account?.provider === "budpay"
                ? `₦${user?.payment?.budpay_funding_charges} charge is applicable`
                : `₦${user?.payment?.paylony_funding_charges} charge is applicable`}
              {account?.provider === "monnify"
                ? " 1% VAT charge is applicable"
                : account?.provider === "budpay"
                ? " ₦35 charge is applicable"
                : "₦30 charge is applicable"}
            </span> */}
          </div>
        ))}
      </div>

      <div className="w-full my-9 flex items-center gap-1 ">
        <div className="w-full relative h-[0px] border border-black/50 "></div>
        <p className=" text-zinc-[#000000B2] text-base font-normal ">or</p>
        <div className="w-full relative h-[0px] border border-black/50 "></div>
      </div>

      <div className=" grid grid-cols-1 md:grid-cols-2  gap-x-9 gap-y-8  my-10 ">
        <div
          onClick={openModal}
          className="flex items-center justify-between py-8 bg-[#FDFDFD] rounded-lg px-3 cursor-pointer "
        >
          <Image
            src={creditCard}
            alt="card"
            className="w-20 h-20 object-cover"
          />
          <div className="flex flex-col gap-1">
            <p className=" text-sm md:text-base text-[#222222]">Card</p>
            <span className="text-xs md:text-sm text-[#7F7F7F]">
              Add money directly from your bank card
            </span>
          </div>
          <ArrowRight />
        </div>
        <RWebShare
          data={{
            title: `username`,
            url: `${user?.user?.user_name}`,
            text: `Share your username`,
          }}
          onClick={() => toast.success("shared successfully!")}
        >
          <div className="flex items-center justify-between py-8 bg-[#FDFDFD] rounded-lg px-3 cursor-pointer ">
            <span className="w-20 h-20 flex items-center justify-center bg-[#F6F6F8] rounded-full">
              @
            </span>
            <div className="flex flex-col gap-1">
              <p className="text-sm md:text-base text-[#222222]">
                Share your @{user?.user?.user_name}
              </p>
              <span className="text-xs md:text-sm text-[#7F7F7F]">
                Share your username and ask for money
              </span>
            </div>
            <ArrowRight />
          </div>
        </RWebShare>
        {/* <div className="flex items-center justify-between py-8 bg-[#FDFDFD] rounded-lg px-3 cursor-pointer hover:scale-105 transition">
          <CiCreditCard2 size={48} />
          <div className="flex flex-col">
            <p className="text-base text-[#222222]">Card</p>
            <span className="text-sm text-[#7F7F7F]">
              Add money directly from your bank card
            </span>
          </div>
          <ArrowRight />
        </div> */}
      </div>

      <FundingTransactions />

      {isOpen && (
        <Modal
          isOpen={isOpen}
          onRequestClose={closeModal}
          style={customStyles}
          ariaHideApp={false}
          shouldCloseOnOverlayClick={true}
          shouldCloseOnEsc={true}
          contentLabel="Start Project Modal"
          overlayClassName={`left-0 bg-[#00000070] outline-none transition-all ease-in-out duration-500 `}
          className="w-full h-full flex items-center justify-center "
        >
          <div className="bg-white rounded-lg px-10 py-10 flex flex-col gap-10 w-full md:w-[50%] z-[999]">
            <div className="flex items-center justify-between">
              <h1 className="text-center text-2xl font-bold">
                Choose a Provider
              </h1>
              <button
                type="button"
                onClick={closeModal}
                className=" text-lg text-white flex justify-center items-center w-10 h-10 bg-[#164e63] rounded-full"
              >
                X
              </button>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 items-center gap-y-10">
              {user?.payment?.fund_budpay !== "0" && (
                <div className="flex flex-col gap-2">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="payment"
                      value="budpay"
                      checked={selectedPayment === "budpay"}
                      onChange={() => handleSelectPayment("budpay")}
                    />
                    <Image src={budpay} alt="" className="w-[122px]" />
                  </label>
                  <span className="ml-10">Budpay</span>
                </div>
              )}
              {user?.payment?.fund_monnify !== "0" && (
                <div className="flex flex-col gap-2">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="payment"
                      value="Monify"
                      checked={selectedPayment === "Monify"}
                      onChange={() => handleSelectPayment("Monify")}
                    />
                    <Image src={Monify} alt="" className="w-[122px]" />
                  </label>
                  <span className="ml-10">Monify</span>
                </div>
              )}

              <div className="flex flex-col gap-2 cursor-pointer">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="payment"
                    value="Monify"
                    checked={selectedPayment === "flutterwave"}
                    onChange={() => handleSelectPayment("flutterwave")}
                  />
                  <Image src={Flutter} alt="" className="w-[122px]" />
                </label>
                <span className="ml-10">flutterwave</span>
              </div>

              {user?.payment?.fund_paystack != "0" && (
                <div className="flex flex-col gap-2">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="payment"
                      value="Paystack"
                      checked={selectedPayment === "Paystack"}
                      onChange={() => handleSelectPayment("Paystack")}
                    />
                    <Image src={Paystack} alt="" className="w-[122px]" />
                  </label>
                  <span className="ml-10">Paystack</span>
                </div>
              )}
            </div>
            {selectedPayment && (
              <>
                <Dialog>
                  <div className="flex items-center gap-5">
                    <DialogTrigger asChild>
                      <button className="bg-[#164e63] text-white py-2 px-4 rounded w-1/2 mx-auto">
                        Proceed
                      </button>
                    </DialogTrigger>
                    <button
                      onClick={closeModal}
                      className="bg-white text-[#164e63] py-2 px-4 rounded w-1/2 mx-auto"
                    >
                      Cancel
                    </button>
                  </div>

                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>
                        {selectedPayment} Checkout Process
                      </DialogTitle>
                      <DialogDescription className="my-5">
                        Enter Your Amount below
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="flex flex-col  gap-4">
                        <Label
                          htmlFor="name"
                          className=" font-semibold text-base"
                        >
                          Amount
                        </Label>
                        <Input
                          type="number"
                          placeholder="Enter Amount"
                          className="col-span-3"
                          onChange={handleAmountChange}
                        />
                        {!isAmountValid && (
                          <span className="text-red-500">
                            Kindly enter your desired amount
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col  gap-4">
                        <ReadOnlyTextInput
                          label="Charges"
                          value={`₦${Number(
                            user?.payment?.funding_charges
                          ).toFixed(2)}`}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      {selectedPayment === "budpay" && (
                        // <Button
                        //   type="button"
                        //   onClick={handleFlutterwavePayment}
                        //   className={`bg-[#164e63] text-white w-1/2 ${
                        //     !isAmountValid && "cursor-not-allowed opacity-50"
                        //   }`}
                        //   disabled={!isAmountValid}
                        // >
                        //   {paymentLoading ? <Spinner /> : "Fund"}
                        // </Button>
                        <BudPayButton {...budPayConfig} />
                      )}
                      {selectedPayment === "Flutterwave" && (
                        <Button
                          type="button"
                          onClick={handleFlutterwavePayment}
                          className={`bg-[#164e63] text-white w-1/2 ${
                            !isAmountValid && "cursor-not-allowed opacity-50"
                          }`}
                          disabled={!isAmountValid}
                        >
                          {paymentLoading ? <Spinner /> : "Fund"}
                        </Button>
                      )}
                      {selectedPayment === "Monify" && (
                        <Button
                          onClick={handleMonifyPayment}
                          className={`bg-[#164e63] text-white w-1/2 ${
                            !isAmountValid && "cursor-not-allowed opacity-50"
                          }`}
                          disabled={!isAmountValid}
                        >
                          Fund
                        </Button>
                      )}
                      {selectedPayment === "Paystack" && (
                        <Button
                          onClick={handlePaystackPayment}
                          className={`bg-[#164e63] text-white w-1/2 ${
                            !isAmountValid && "cursor-not-allowed opacity-50"
                          }`}
                          disabled={!isAmountValid}
                        >
                          Fund
                        </Button>
                      )}
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </>
            )}
          </div>
        </Modal>
      )}
      {/* {isOpen && <Backdrop close={closeModal} />} */}
    </main>
  );
};

export default Fundwallet;

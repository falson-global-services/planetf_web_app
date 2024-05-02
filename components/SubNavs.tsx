"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import { IoIosArrowDown, IoMdSettings } from "react-icons/io";
import { BiHomeAlt, BiSolidUserAccount } from "react-icons/bi";
import { BsGraphUpArrow, BsInbox } from "react-icons/bs";
import {
  FiActivity,
  FiBox,
  FiHardDrive,
  FiLayout,
  FiSidebar,
} from "react-icons/fi";
import {
  FaArrowRightArrowLeft,
  FaCodeCommit,
  FaMoneyBillTransfer,
} from "react-icons/fa6";
import {
  FaBarcode,
  FaGraduationCap,
  FaPhoneAlt,
  FaRegLightbulb,
  FaWallet,
} from "react-icons/fa";
import { IoPhonePortraitOutline, IoTvSharp } from "react-icons/io5";
import {
  MdLockReset,
  MdOutlineElectricalServices,
  MdPassword,
  MdReport,
  MdSecurity,
  MdVerified,
} from "react-icons/md";
import { GiWallet } from "react-icons/gi";
import Modal from "react-modal";
import { CloseIcon } from "@/icons/CloseIcon";
import CustomButton from "./Form/CustomButton";
import { toast } from "react-toastify";
import axios, { AxiosError } from "axios";
import { BASE_URL } from "@/utils/baseUrl";
import { useUser } from "@/hooks/auth/useUser";
import { useToken } from "@/hooks/auth/useToken";
import { Spinner } from "./Spinner";
import Swal from "sweetalert2";
import { SlGraph } from "react-icons/sl";

const createPostModalStyles: Modal.Styles = {
  overlay: {
    position: "fixed",
    top: 20,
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

const navbarLinks = [
  {
    id: 10,
    icon: <BiHomeAlt size={24} className="-ml-3 xl:ml-0" />,
    title: "Dashboard",
    url: "/user",
    // arrowIcon: <IoIosArrowDown className="hidden xl:block" />,
  },
  {
    id: 1,
    icon: <GiWallet size={24} className="-ml-3 xl:ml-0" />,
    title: "Wallets",
    url: "/user",
    arrowIcon: <IoIosArrowDown className="hidden xl:block" />,
    sublinks: [
      {
        id: 1,
        title: "Fund Wallet",
        url: "/user/fundwallet",
        subIcon: <FaWallet size={24} className="-ml-3 xl:ml-0" />,
      },
      {
        id: 3,
        title: "CG Wallet",
        url: "/user/cgwallet",
        subIcon: <FaArrowRightArrowLeft size={24} className="-ml-3 xl:ml-0" />,
      },
      {
        id: 2,
        title: "CG Transfer",
        url: "/user/cgtransfer",
        subIcon: <FaArrowRightArrowLeft size={24} className="-ml-3 xl:ml-0" />,
      },
      
    ],
  },
  {
    id: 2,
    icon: <FaMoneyBillTransfer size={24} className="-ml-3 xl:ml-0" />,
    title: "Products",
    url: "/user/products",
    // arrowIcon: <IoIosArrowDown className="hidden xl:block" />,
    // sublinks: [
    //   {
    //     id: 1,
    //     title: "Buy Airtime",
    //     url: "/user/buy-airtime",
    //     subIcon: (
    //       <FaPhoneAlt size={24} className="-ml-3 xl:ml-0 text-[#c49829]" />
    //     ),
    //   },
    //   { id: 2, title: "Buy Airtime Pin", url: "/user/buy-airtimepin" },
    //   {
    //     id: 3,
    //     title: "Buy Data",
    //     url: "/user/buy-data",
    //     subIcon: (
    //       <IoPhonePortraitOutline
    //         size={24}
    //         className="-ml-3 xl:ml-0 text-[#2b2e32]"
    //       />
    //     ),
    //   },
    //   { id: 4, title: "Buy Data Pin", url: "/user/buy-datapin" },
    //   {
    //     id: 5,
    //     title: "Buy TV",
    //     url: "/user/buy-tv",
    //     subIcon: (
    //       <IoTvSharp size={24} className="-ml-3 xl:ml-0 text-[#222c38]" />
    //     ),
    //   },
    //   {
    //     id: 6,
    //     title: "Buy Electricity",
    //     url: "/user/buy-electricity",
    //     subIcon: (
    //       <FaRegLightbulb size={24} className="-ml-3 xl:ml-0 text-[#a75551]" />
    //     ),
    //   },
    //   { id: 8, title: "Betting Topup", url: "/user/betting" },
    //   {
    //     id: 9,
    //     title: "Education",
    //     url: "/user/result-checker",
    //     subIcon: (
    //       <FaGraduationCap size={24} className="-ml-3 xl:ml-0 text-[#223487]" />
    //     ),
    //   },
    //   {
    //     id: 10,
    //     title: "Airtime To Cash",
    //     url: "/user/airtime-converter",
    //     subIcon: <FaArrowRightArrowLeft size={24} className="-ml-3 xl:ml-0" />,
    //   },
    //   {
    //     id: 11,
    //     title: "Auto Buy",
    //     url: "/user/auto-buy",
    //     subIcon: <FaArrowRightArrowLeft size={24} className="-ml-3 xl:ml-0" />,
    //   },
    // ],
  },
  {
    id: 3,
    icon: <FaCodeCommit size={24} className="-ml-3 xl:ml-0" />,
    title: "Commission",
    url: "/user/commission",
    arrowIcon: <IoIosArrowDown className="hidden xl:block" />,
    sublinks: [
      {
        id: 1,
        title: "Commission List",
        url: "/user/commission/commission-list",
        subIcon: <FaCodeCommit size={24} className="-ml-3 xl:ml-0" />,
      },
      {
        id: 3,
        title: "Commission Records",
        url: "/user/commission/commission-record",
        subIcon: <FaCodeCommit size={24} className="-ml-3 xl:ml-0" />,
      },
    ],
  },
  {
    id: 4,
    icon: <BsGraphUpArrow size={24} className="-ml-3 xl:ml-0" />,
    title: "Transactions",
    url: "/user/transactions",
    arrowIcon: <IoIosArrowDown className="hidden xl:block" />,
    sublinks: [
      {
        id: 1,
        title: "All Transactions",
        url: "/user/transactions",
        subIcon: <SlGraph size={24} className="-ml-3 xl:ml-0" />,
      },
      {
        id: 2,
        title: "Pending Transactions",
        url: "/user/transactions/pending-transaction",
        subIcon: <SlGraph size={24} className="-ml-3 xl:ml-0" />,
      },
      {
        id: 3,
        title: "Success Transactions",
        url: "/user/transactions/success-transaction",
        subIcon: <SlGraph size={24} className="-ml-3 xl:ml-0" />,
      },
      {
        id: 4,
        title: "Reversed Transactions",
        url: "/user/transactions/reversed-transaction",
        subIcon: <SlGraph size={24} className="-ml-3 xl:ml-0" />,
      },
      {
        id: 5,
        title: "Sales Report",
        url: "/user/salesreport",
        subIcon: <MdReport size={24} className="-ml-3 xl:ml-0" />,
      },
      {
        id: 6,
        title: "Statement of Account",
        url: "/user/account-statement",
        subIcon: <BiSolidUserAccount size={24} className="-ml-3 xl:ml-0" />,
      },
    ],
  },
  {
    id: 5,
    icon: <BsInbox size={24} className="-ml-3 xl:ml-0" />,
    title: "Upgrade",
    url: "/user/upgrade",
    // arrowIcon: <IoIosArrowDown className="hidden xl:block" />,
  },
  // {
  //   id: 9,
  //   icon: <BsInbox size={24} className="-ml-3 xl:ml-0" />,
  //   title: "Statement of Account",
  //   // url: "/user/upgrade",
  //   // arrowIcon: <IoIosArrowDown className="hidden xl:block" />,
  // },
  {
    id: 6,
    icon: <FiSidebar size={24} className="-ml-3 xl:ml-0" />,
    title: "Refer and Earn",
    url: "/user/refer",
    arrowIcon: <IoIosArrowDown className="hidden xl:block" />,
    sublinks: [
      // {
      //   id: 1,
      //   title: "Promo Code",
      //   url: "/user/promo-code",
      //   subIcon: <FaBarcode size={24} className="-ml-3 xl:ml-0" />,
      // },
      // {
      //   id: 3,
      //   title: "KYC",
      //   url: "/kyc",
      //   subIcon: <MdVerified size={24} className="-ml-3 xl:ml-0" />,
      // },
    ],
  },
  {
    id: 12,
    title: "KYC",
    url: "/kyc",
    icon: <MdVerified size={24} className="-ml-3 xl:ml-0" />,
  },
  {
    id: 7,
    icon: <IoMdSettings size={24} className="-ml-3 xl:ml-0" />,
    title: "Settings",
    url: "/user/settings",
    arrowIcon: <IoIosArrowDown className="hidden xl:block" />,
    sublinks: [
      {
        id: 1,
        title: "Enable Transaction Pin",
        url: "/user/settings/enable-transaction-pin",
        subIcon: <FaBarcode size={24} className="-ml-3 xl:ml-0" />,
      },
      {
        id: 2,
        title: "Change Password",
        url: "/user/settings/change-password",
        subIcon: <MdPassword size={24} className="-ml-3 xl:ml-0" />,
      },
      {
        id: 3,
        title: "Change Transaction Pin",
        url: "/user/settings/change-transaction-pin",
        subIcon: <MdLockReset size={24} className="-ml-3 xl:ml-0" />,
      },
      // {
      //   id: 4,
      //   title: "2FA Security",
      //   url: "/user/settings/security",
      //   subIcon: <MdSecurity size={24} className="-ml-3 xl:ml-0" />,
      // },
    ],
  },
];

type Props = {};

const SubNavs = (props: Props) => {
  const [activeLink, setActiveLink] = useState<string | null>(null);
  const [isStatementModalOpen, setIsStatementModalOpen] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { token } = useToken();

  const getFirstDayOfMonth = () => {
    const currentDate = new Date();
    const firstDayOfMonth = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      1
    );
    return firstDayOfMonth.toISOString().split("T")[0];
  };

  useEffect(() => {
    // Set the default values for fromDate and toDate when the component mounts
    setFromDate(getFirstDayOfMonth());
    setToDate(new Date().toISOString().split("T")[0]);
  }, []);

  const closeModal = () => {
    setIsStatementModalOpen(false);
  };

  const openModal = () => {
    setIsStatementModalOpen(true);
  };

  // const handleLinkClick = (linkId: any) => {
  //   setActiveLink(linkId);
  // };

  const handleLinkClick = (linkId: string) => {
    setActiveLink((prevActiveLink) =>
      prevActiveLink === linkId ? null : linkId
    );
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const response = await axios.post(
        `${BASE_URL}/account-statement`,
        {
          from: fromDate,
          to: toDate,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response?.data?.success === 1) {
        Swal.fire({
          icon: "success",
          title: "Success",
          text: response?.data?.message,
        });
        closeModal();
        setIsLoading(false);
      } else {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: response?.data?.message,
        });
        setIsLoading(false);

        throw new Error(response?.data?.message);
      }
    } catch (error: unknown) {
      if (error instanceof AxiosError) {
        setIsLoading(false);
        toast.error(error?.response?.data?.error?.message);
        throw new Error(error?.response?.data?.error?.message);
      } else if (error instanceof Error) {
        throw error;
      } else throw new Error("Error occurred while creating account");
    }
  };

  return (
    <nav className="w-full ">
      <ul className="flex flex-col justify-between gap-5 whitespace-nowrap w-full">
        {navbarLinks.map((link) => (
          <li key={link.id}>
            {link.sublinks ? (
              <div
                className={`hover:bg-slate-100 transition duration-200 p-4 rounded-xl w-[20%] xl:w-full group ${
                  activeLink === link.title ? "bg-slate-100 " : ""
                } `}
                onClick={() => handleLinkClick(link.title)}
              >
                <div className="flex items-center justify-between gap-2 group-hover:text-[#164e63] cursor-pointer">
                  <div className="flex items-center gap-2">
                    {link.icon}
                    <span className="hidden xl:flex text-sm font-medium text-[#164e63]">
                      {link.title}
                    </span>
                  </div>
                  {link.sublinks && (
                    <IoIosArrowDown
                      className={`${
                        activeLink === link.title ? "transform rotate-180" : ""
                      } hidden xl:block`}
                    />
                  )}
                </div>
              </div>
            ) : (
              <Link href={`${link.url}`}>
                <div
                  className={`hover:bg-slate-100 transition duration-300 ease-in-out p-4 rounded-xl w-[20%] xl:w-full group ${
                    activeLink === link.title ? "bg-slate-100 " : ""
                  } `}
                  onClick={() => handleLinkClick(link.title)}
                >
                  <div className="flex items-center justify-between gap-2 group-hover:text-[#164e63]">
                    <div className="flex items-center gap-2">
                      {link.icon}
                      <span className="hidden xl:flex text-sm font-medium text-[#164e63]">
                        {link.title}
                      </span>
                    </div>
                    {link.arrowIcon}
                  </div>
                </div>
              </Link>
            )}

            {/* Render sublinks if they exist */}
            {link.sublinks && activeLink === link.title && (
              <ul className=" mt-2 p-3 bg-slate-100 border border-gray-200 duration-300 ease-in-out rounded shadow flex flex-col gap-4   ">
                {link.sublinks.map((sublink) => (
                  <li key={sublink.id}>
                    <Link
                      href={`${sublink.url}`}
                      className="flex items-center  justify-center xl:justify-start gap-2 text-[#164e63]"
                    >
                      {sublink?.subIcon}
                      <span className="hidden xl:flex text-sm font-medium text-[#164e63] hover:text-[#164e63]">
                        {sublink.title}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
        {/* <button
          className={`hover:bg-slate-100 transition duration-200 p-4 rounded-xl w-[20%] xl:w-full group `}
          onClick={openModal}
        >
          <div className="flex items-center gap-2">
            <BiSolidUserAccount size={24} className="-ml-3 xl:ml-0" />
            <span className="hidden xl:flex text-sm font-medium text-[#164e63]">
              Statement Of Account
            </span>
          </div>
        </button> */}
      </ul>

      {isStatementModalOpen && (
        <Modal
          isOpen={isStatementModalOpen}
          onRequestClose={closeModal}
          style={createPostModalStyles}
          ariaHideApp={false}
          shouldCloseOnOverlayClick={true}
          shouldCloseOnEsc={true}
          contentLabel="Start Project Modal"
          overlayClassName={`inset-0 bg-[#00000070] outline-none transition-all ease-in-out duration-500 z-[999]`}
          className="w-full h-screen flex items-center justify-center "
          // parentSelector={() => document.querySelector(".root")!}
        >
          <div className="bg-white px-7 py-6 rounded-2xl flex flex-col gap-10 md:w-[50%]lg:w-[30%] text-[#000] z-50">
            <div className=" flex justify-between items-center border-b pb-6 ">
              <h1 className=" text-xl text-center font-semibold">
                Your Statement of account
              </h1>
              <button onClick={closeModal} className="">
                <CloseIcon />
              </button>
            </div>
            <div className="flex flex-col gap-5">
              <div className="flex items-center gap-5">
                <div className="w-full">
                  <label className="block mb-2">From:</label>
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="border rounded p-2 w-full"
                  />
                </div>
                <div className="w-full">
                  <label className="block mb-2">To:</label>
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="border rounded p-2 w-full"
                  />
                </div>
              </div>

              <CustomButton
                onClick={handleSubmit}
                className="bg-[#164e63] border border-[#164e63] w-full text-white hover:opacity-80"
              >
                {isLoading ? <Spinner /> : "Generate"}
              </CustomButton>
            </div>
          </div>
        </Modal>
      )}
    </nav>
  );
};

export default SubNavs;

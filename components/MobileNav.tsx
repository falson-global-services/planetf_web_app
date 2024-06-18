import React, { useEffect, useState } from "react";
import { IoMdClose } from "react-icons/io";
import { IoIosArrowDown } from "react-icons/io";
import { BiHomeAlt, BiSolidUserAccount } from "react-icons/bi";
import { BsGraphUpArrow, BsInbox } from "react-icons/bs";
import { CgArrowAlignH } from "react-icons/cg";
import {
  FiActivity,
  FiBox,
  FiHardDrive,
  FiLayout,
  FiSidebar,
} from "react-icons/fi";
import Link from "next/link";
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
import {
  MdLockReset,
  MdOutlineElectricalServices,
  MdPassword,
  MdReport,
  MdVerified,
} from "react-icons/md";
import { IoPhonePortraitOutline, IoTvSharp } from "react-icons/io5";
import { GiWallet } from "react-icons/gi";
import Modal from "react-modal";
import { CloseIcon } from "@/icons/CloseIcon";
import CustomButton from "./Form/CustomButton";
import axios, { AxiosError } from "axios";
import { BASE_URL } from "@/utils/baseUrl";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { useToken } from "@/hooks/auth/useToken";
import { Spinner } from "./Spinner";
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
    icon: <BiHomeAlt size={24} className="" />,
    title: "Dashboard",
    url: "/user",
    // arrowIcon: <IoIosArrowDown className="hidden xl:block" />,
  },
  {
    id: 1,
    icon: <GiWallet size={24} />,
    title: "Wallets",
    url: "/user",
    arrowIcon: <IoIosArrowDown />,
    sublinks: [
      {
        id: 1,
        title: "Fund Wallet",
        url: "/user/fundwallet",
        subIcon: <FaWallet size={24} />,
      },
      {
        id: 2,
        title: "CG Transfer",
        url: "/user/cgtransfer",
        subIcon: <FaArrowRightArrowLeft size={24} />,
      },
      {
        id: 3,
        title: "CG Wallet",
        url: "/user/cgwallet",
        subIcon: <FaArrowRightArrowLeft size={24} />,
      },
    ],
  },
  {
    id: 2,
    icon: <FaMoneyBillTransfer size={24} className="" />,
    title: "Products",
    url: "/user/products",
    // arrowIcon: <IoIosArrowDown className="hidden xl:block" />,
    // sublinks: [
    //   {
    //     id: 1,
    //     title: "Buy Airtime",
    //     url: "/user/buy-airtime",
    //     subIcon: <FaPhoneAlt size={24} className="text-[#c49829]" />,
    //   },
    //   // { id: 2, title: "Buy Airtime Pin", url: "/user/buy-airtimepin" },
    //   {
    //     id: 3,
    //     title: "Buy Data",
    //     url: "/user/buy-data",
    //     subIcon: (
    //       <IoPhonePortraitOutline size={24} className="text-[#2b2e32]" />
    //     ),
    //   },
    //   // { id: 4, title: "Buy Data Pin", url: "/user/buy-datapin" },
    //   {
    //     id: 5,
    //     title: "Buy TV",
    //     url: "/user/buy-tv",
    //     subIcon: <IoTvSharp size={24} className="text-[#222c38]" />,
    //   },
    //   {
    //     id: 6,
    //     title: "Buy Electricity",
    //     url: "/user/buy-electricity",
    //     subIcon: <FaRegLightbulb size={24} className="text-[-[#a75551]" />,
    //   },
    //   // { id: 8, title: "Betting Topup", url: "/user/betting" },
    //   {
    //     id: 9,
    //     title: "Education",
    //     url: "/user/result-checker",
    //     subIcon: <FaGraduationCap size={24} className="text-[#223487]" />,
    //   },
    //   {
    //     id: 10,
    //     title: "Airtime To Cash",
    //     url: "/user/airtime-converter",
    //     subIcon: <FaArrowRightArrowLeft size={24} />,
    //   },
    // ],
  },
  {
    id: 3,
    icon: <FiActivity size={24} />,
    title: "Commission",
    url: "/user/commission",
    arrowIcon: <IoIosArrowDown />,
    sublinks: [
      {
        id: 1,
        title: "Commission List",
        url: "/user/commission/commission-list",
        subIcon: <FaCodeCommit size={24} className="" />,
      },
      {
        id: 3,
        title: "Commission Records",
        url: "/user/commission/commission-record",
        subIcon: <FaCodeCommit size={24} className="" />,
      },
    ],
  },
  {
    id: 4,
    icon: <BsGraphUpArrow size={24} className="" />,
    title: "Transactions",
    url: "/user/transactions",
    arrowIcon: <IoIosArrowDown className="hidden xl:block" />,
    sublinks: [
      {
        id: 1,
        title: "All Transactions",
        url: "/user/transactions",
        subIcon: <SlGraph size={24} className="" />,
      },
      {
        id: 2,
        title: "Pending Transactions",
        url: "/user/transactions/pending-transaction",
        subIcon: <SlGraph size={24} className="" />,
      },
      {
        id: 3,
        title: "Success Transactions",
        url: "/user/transactions/success-transaction",
        subIcon: <SlGraph size={24} className="" />,
      },
      {
        id: 4,
        title: "Reversed Transactions",
        url: "/user/transactions/reversed-transaction",
        subIcon: <SlGraph size={24} className="" />,
      },
      {
        id: 5,
        title: "Sales Report",
        url: "/user/salesreport",
        subIcon: <MdReport size={24} />,
      },
      {
        id: 6,
        title: "Statement of Account",
        url: "/user/account-statement",
        subIcon: <BiSolidUserAccount size={24}  />,
      },
    ],
  },
  {
    id: 5,
    icon: <BsInbox size={24} />,
    title: "Upgrade to Reseller",
    url: "/user/upgrade",
    arrowIcon: <IoIosArrowDown />,
  },

  {
    id: 6,
    icon: <FiSidebar size={24} />,
    title: "Refer and Earn",
    url: "/user/refer",
    // arrowIcon: <IoIosArrowDown />,
    // sublinks: [
    //   {
    //     id: 1,
    //     title: "Promo Code",
    //     url: "/user/promo-code",
    //     subIcon: <FaBarcode size={24} className="" />,
    //   },
      
    // ],
  },
  {
    id: 12,
    title: "KYC",
    url: "/kyc",
    icon: <MdVerified size={24} className="" />,
  },
  {
    id: 19,
    icon: <CgArrowAlignH size={24}  />,
    title: "Api Documentation",
    url: "/user/documentation",
    // arrowIcon: <IoIosArrowDown className="hidden xl:block" />,
  },
  {
    id: 7,
    icon: <FiHardDrive size={24} />,
    title: "Settings",
    url: "/user/settings",
    // arrowIcon: <IoIosArrowDown />,
    // sublinks: [
    //   {
    //     id: 1,
    //     title: "Enable Transaction Pin",
    //     url: "/user/settings/enable-transaction-pin",
    //     subIcon: <FaBarcode size={24} className="" />,
    //   },
    //   {
    //     id: 2,
    //     title: "Change Password",
    //     url: "/user/settings/change-password",
    //     subIcon: <MdPassword size={24} className="" />,
    //   },
    //   {
    //     id: 3,
    //     title: "Change Transaction Pin",
    //     url: "/user/settings/change-transaction-pin",
    //     subIcon: <MdLockReset size={24} className="" />,
    //   },
    //   // {
    //   //   id: 4,
    //   //   title: "2FA Security",
    //   //   url: "/user/settings/security",
    //   //   subIcon: <MdSecurity size={24} className="" />,
    //   // },
    // ],
  },
];

type Props = {
  setShowMobileMenu: (values: boolean) => void;
  showMobileMenu: boolean;
};

const MobileNav = ({ setShowMobileMenu, showMobileMenu }: Props) => {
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

  const handleLinkClick = (linkId: string) => {
    setActiveLink((prevActiveLink) =>
      prevActiveLink === linkId ? null : linkId
    );
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const response = await axios.post(
        `account-statement`,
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
    <div
      className={`fixed top-0 h-screen z-[999] w-full transform transition-transform ${
        showMobileMenu ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="flex justify-between">
        <nav className="sm:w-[40%] bg-[#164e63] h-screen transition-transform ">
          <ul className="flex flex-col justify-between gap-5 whitespace-nowrap w-full p-5">
            {navbarLinks.map((link) => (
              <li key={link.id}>
                {link.sublinks ? (
                  <div
                    className={` transition duration-200 p-4 rounded-x w-full group  `}
                    onClick={() => handleLinkClick(link.title)}
                  >
                    <div className="flex items-center justify-between gap-2  cursor-pointer text-white">
                      <div className="flex items-center gap-2 text-white">
                        {link.icon}
                        <span className="flex text-sm font-medium text-white">
                          {link.title}
                        </span>
                      </div>
                      {link.sublinks && (
                        <IoIosArrowDown
                          className={`${
                            activeLink === link.title
                              ? "transform rotate-180"
                              : ""
                          } `}
                        />
                      )}
                    </div>
                  </div>
                ) : (
                  <Link href={`${link.url}`}>
                    <div
                      className={` transition duration-200 p-4 rounded-xl w-full group `}
                      onClick={() => handleLinkClick(link.title)}
                    >
                      <div
                        className="text-white flex items-center justify-between gap-2"
                        onClick={() => setShowMobileMenu(false)}
                      >
                        <div className="flex items-center gap-2">
                          {link.icon}
                          <span className="flex text-sm font-medium text-white">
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
                  <ul className=" mt-2 p-3 bg-[#144659] rounded shadow flex flex-col gap-4   ">
                    {link.sublinks.map((sublink) => (
                      <li
                        key={sublink.id}
                        onClick={() => setShowMobileMenu(false)}
                      >
                        <Link
                          href={`${sublink.url}`}
                          className="flex items-center justify-start gap-2 text-white"
                        >
                          {sublink?.subIcon}
                          <span className="flex text-sm font-medium text-white">
                            {sublink.title}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
            <button
              className={`flex items-center justify-start gap-2 text-white`}
              onClick={openModal}
            >
              <div className="flex items-center gap-2">
                <BiSolidUserAccount size={24} />
                <span className="flex text-sm font-medium text-white">
                  Statement Of Account
                </span>
              </div>
            </button>
          </ul>
        </nav>
        <div
          onClick={() => setShowMobileMenu(false)}
          className="bg-[#02080a]/90 w-[60%] flex justify-end"
        >
          <div className="cursor-pointer w-8 h-8 border border-white text-white rounded-full flex items-center justify-center mt-4 transition-transform">
            <IoMdClose size={24} />
          </div>
        </div>
      </div>
      {isStatementModalOpen && (
        <Modal
          isOpen={isStatementModalOpen}
          onRequestClose={closeModal}
          style={createPostModalStyles}
          ariaHideApp={false}
          shouldCloseOnOverlayClick={true}
          shouldCloseOnEsc={true}
          contentLabel=" Modal"
          overlayClassName={`inset-0 bg-[#00000070] outline-none transition-all ease-in-out duration-500 z-[999]`}
          className="w-full h-screen flex items-center justify-center "
        >
          <div className="bg-white px-7 py-6 rounded-2xl flex flex-col gap-10 w-full text-[#000] z-50">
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
    </div>
  );
};

export default MobileNav;

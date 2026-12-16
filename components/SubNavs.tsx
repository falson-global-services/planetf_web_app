"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import { IoIosArrowDown } from "react-icons/io";
import { BiHomeAlt, BiSolidUserAccount } from "react-icons/bi";
import { BsGraphUpArrow, BsInbox } from "react-icons/bs";
import { CgArrowAlignH } from "react-icons/cg";
import { FiActivity, FiGift, FiHardDrive, FiSidebar, FiRepeat, FiUsers } from "react-icons/fi";
import { FaArrowRightArrowLeft, FaCodeCommit, FaMoneyBillTransfer } from "react-icons/fa6";
import { FaWallet } from "react-icons/fa";
import { MdReport, MdVerified } from "react-icons/md";
import { GiWallet } from "react-icons/gi";
import { LuLogOut } from "react-icons/lu";
import Modal from "react-modal";
import { CloseIcon } from "@/icons/CloseIcon";
import CustomButton from "./Form/CustomButton";
import { toast } from "sonner";
import axios, { AxiosError } from "axios";
import { useUser } from "@/hooks/auth/useUser";
import { useToken } from "@/hooks/auth/useToken";
import { Spinner } from "./Spinner";
import { NewBadge } from "./NewBadge";
import { SlGraph } from "react-icons/sl";
import { usePathname, useRouter } from "next/navigation";
import Cookies from "js-cookie";

const createPostModalStyles: Modal.Styles = {
  overlay: { position: "fixed", top: 0, right: 0, bottom: 0, left: 0, opacity: "1", zIndex: 1000 },
  content: {
    borderRadius: "10px",
    top: "50%",
    left: "50%",
    right: "auto",
    bottom: "auto",
    transform: "translate(-50%, -50%)",
    opacity: "1",
    padding: 0,
    border: "none",
    background: "transparent",
  },
};

const navbarLinks = [
  {
    id: 10,
    icon: <BiHomeAlt size={20} />,
    title: "Dashboard",
    url: "/user",
  },
  {
    id: 1,
    icon: <GiWallet size={20} />,
    title: "Wallets",
    url: "/user",
    sublinks: [
      { id: 1, title: "Fund Wallet", url: "/user/fundwallet", subIcon: <FaWallet size={16} /> },
      { id: 2, title: "CG Transfer", url: "/user/cgtransfer", subIcon: <FaArrowRightArrowLeft size={16} /> },
      { id: 3, title: "CG Wallet", url: "/user/cgwallet", subIcon: <FaArrowRightArrowLeft size={16} /> },
    ],
  },
  {
    id: 2,
    icon: <FaMoneyBillTransfer size={20} />,
    title: "Products",
    url: "/user/products",
  },
  {
    id: 20,
    icon: <FiGift size={20} />,
    title: "Gift Vouchers",
    url: "/user/gift-vouchers",
    isNew: true,
  },
  {
    id: 21,
    icon: <FiUsers size={20} />,
    title: "My People",
    url: "/user/my-people",
    isNew: true,
  },
  {
    id: 22,
    icon: <FiRepeat size={20} />,
    title: "Never run out",
    url: "/user/never-run-out",
    isNew: true,
  },
  {
    id: 3,
    icon: <FiActivity size={20} />,
    title: "Commission",
    url: "/user/commission",
    sublinks: [
      { id: 1, title: "Commission List", url: "/user/commission/commission-list", subIcon: <FaCodeCommit size={16} /> },
      { id: 3, title: "Commission Records", url: "/user/commission/commission-record", subIcon: <FaCodeCommit size={16} /> },
    ],
  },
  {
    id: 4,
    icon: <BsGraphUpArrow size={20} />,
    title: "Transactions",
    url: "/user/transactions",
    sublinks: [
      { id: 1, title: "All Transactions", url: "/user/transactions", subIcon: <SlGraph size={16} /> },
      { id: 2, title: "Pending Transactions", url: "/user/transactions/pending-transaction", subIcon: <SlGraph size={16} /> },
      { id: 3, title: "Success Transactions", url: "/user/transactions/success-transaction", subIcon: <SlGraph size={16} /> },
      { id: 4, title: "Reversed Transactions", url: "/user/transactions/reversed-transaction", subIcon: <SlGraph size={16} /> },
      { id: 5, title: "Sales Report", url: "/user/salesreport", subIcon: <MdReport size={16} /> },
      { id: 6, title: "Statement of Account", url: "/user/account-statement", subIcon: <BiSolidUserAccount size={16} /> },
    ],
  },
  {
    id: 5,
    icon: <BsInbox size={20} />,
    title: "Upgrade to Reseller",
    url: "/user/upgrade",
  },
  {
    id: 6,
    icon: <FiSidebar size={20} />,
    title: "Refer and Earn",
    url: "/user/refer",
  },
  {
    id: 12,
    title: "KYC",
    url: "/kyc-verify",
    icon: <MdVerified size={20} />,
  },
  {
    id: 19,
    icon: <CgArrowAlignH size={20} />,
    title: "Api Documentation",
    url: "/user/documentation",
  },
  {
    id: 7,
    icon: <FiHardDrive size={20} />,
    title: "Settings",
    url: "/user/settings",
  },
];

function getActiveGroup(pathname: string): string | null {
  for (const link of navbarLinks) {
    if (link.sublinks?.some((s) => s.url === pathname)) {
      return link.title;
    }
  }
  return null;
}

type Props = {};

const SubNavs = (_props: Props) => {
  const pathname = usePathname();
  const router = useRouter();
  const [activeLink, setActiveLink] = useState<string | null>(() => getActiveGroup(pathname));
  const [isStatementModalOpen, setIsStatementModalOpen] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { token } = useToken();
  const { data: user } = useUser();

  useEffect(() => {
    const group = getActiveGroup(pathname);
    if (group) setActiveLink(group);
  }, [pathname]);

  useEffect(() => {
    const d = new Date();
    setFromDate(new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split("T")[0]);
    setToDate(d.toISOString().split("T")[0]);
  }, []);

  const handleLinkClick = (title: string) => {
    setActiveLink((prev) => (prev === title ? null : title));
  };

  const handleLogout = () => {
    toast.success("You have successfully logged out");
    Cookies.remove("token");
    setTimeout(() => router.push("/login"), 1500);
  };

  const closeModal = () => setIsStatementModalOpen(false);

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const response = await axios.post(
        `/account-statement`,
        { from: fromDate, to: toDate },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response?.data?.success === 1) {
        toast.success(response?.data?.message);
        closeModal();
      } else {
        toast.error(response?.data?.message);
        throw new Error(response?.data?.message);
      }
    } catch (error: unknown) {
      if (error instanceof AxiosError) {
        toast.error(error?.response?.data?.error?.message);
        throw new Error(error?.response?.data?.error?.message);
      } else if (error instanceof Error) {
        throw error;
      } else throw new Error("Error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const getInitials = (name?: string) =>
    name ? name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) : "U";

  const walletBalance = user?.balances?.wallet
    ? Number(user.balances.wallet).toLocaleString("en-NG", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    : null;

  return (
    <nav className="flex flex-col h-full">
      {/* ── User profile: collapsed (md) = avatar only ── */}
      <div className="xl:hidden flex justify-center mb-4">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0"
          style={{
            background: "linear-gradient(135deg, #22d3ee 0%, #0e7490 100%)",
            color: "#071e2b",
          }}
        >
          {getInitials(user?.user?.full_name)}
        </div>
      </div>

      {/* ── User profile: expanded (xl) = full card ── */}
      <div className="hidden xl:block mb-4">
        <div
          className="flex items-center gap-3 p-3 rounded-2xl"
          style={{
            background: "rgba(34,211,238,0.07)",
            border: "1px solid rgba(34,211,238,0.14)",
          }}
        >
          <div
            className="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-sm"
            style={{
              background: "linear-gradient(135deg, #22d3ee 0%, #0e7490 100%)",
              color: "#071e2b",
            }}
          >
            {getInitials(user?.user?.full_name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-white font-semibold text-sm truncate leading-tight">
              {user?.user?.full_name || "User"}
            </p>
            <p className="text-xs truncate mt-0.5" style={{ color: "rgba(255,255,255,0.45)" }}>
              {user?.user?.email}
            </p>
          </div>
        </div>
        {walletBalance && (
          <div
            className="flex items-center justify-between mt-2 px-3 py-2 rounded-xl"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.07)",
            }}
          >
            <span className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>
              Wallet
            </span>
            <span className="text-sm font-bold" style={{ color: "#22d3ee" }}>
              ₦{walletBalance}
            </span>
          </div>
        )}
      </div>

      {/* ── Section label (xl only) ── */}
      <div className="hidden xl:block mb-2">
        <span
          className="text-[10px] font-semibold tracking-[0.14em] uppercase"
          style={{ color: "rgba(255,255,255,0.28)" }}
        >
          Menu
        </span>
      </div>

      {/* ── Scrollable nav list ── */}
      <div className="flex-1 overflow-y-auto" style={{ overflowX: "hidden" }}>
        <ul className="flex flex-col gap-0.5">
          {navbarLinks.map((link) => {
            const isActive = pathname === link.url;
            const isExpanded = activeLink === link.title;

            return (
              <li key={link.id}>
                {link.sublinks ? (
                  <>
                    <button
                      className="w-full flex items-center justify-center xl:justify-start rounded-xl transition-colors duration-200"
                      style={{
                        padding: "10px 12px",
                        background: isExpanded ? "rgba(34,211,238,0.10)" : "transparent",
                        color: isExpanded ? "#22d3ee" : "rgba(255,255,255,0.72)",
                        minHeight: 44,
                      }}
                      onClick={() => handleLinkClick(link.title)}
                    >
                      <span
                        className="flex-shrink-0"
                        style={{
                          color: isExpanded ? "#22d3ee" : "rgba(255,255,255,0.45)",
                          transition: "color 200ms",
                        }}
                      >
                        {link.icon}
                      </span>
                      <span className="hidden xl:flex flex-1 items-center justify-between ml-3">
                        <span className="text-sm font-medium">{link.title}</span>
                        <IoIosArrowDown
                          size={15}
                          style={{
                            color: isExpanded ? "#22d3ee" : "rgba(255,255,255,0.3)",
                            transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                            transition: "transform 280ms ease, color 200ms",
                          }}
                        />
                      </span>
                    </button>

                    {/* Animated sublinks — xl only */}
                    <div
                      className="hidden xl:block"
                      style={{
                        maxHeight: isExpanded ? "400px" : "0px",
                        opacity: isExpanded ? 1 : 0,
                        overflow: "hidden",
                        transition:
                          "max-height 320ms cubic-bezier(0.4,0,0.2,1), opacity 220ms ease",
                      }}
                    >
                      <ul
                        className="ml-4 mr-1 mt-1 mb-1.5 pl-3 flex flex-col gap-0.5"
                        style={{ borderLeft: "1px solid rgba(34,211,238,0.18)" }}
                      >
                        {link.sublinks.map((sublink) => {
                          const isSubActive = pathname === sublink.url;
                          return (
                            <li key={sublink.id}>
                              <Link
                                href={sublink.url}
                                className="flex items-center gap-2.5 rounded-lg transition-colors duration-200"
                                style={{
                                  padding: "8px 12px",
                                  color: isSubActive ? "#22d3ee" : "rgba(255,255,255,0.55)",
                                  background: isSubActive
                                    ? "rgba(34,211,238,0.09)"
                                    : "transparent",
                                  minHeight: 38,
                                }}
                              >
                                <span
                                  style={{
                                    color: "rgba(255,255,255,0.35)",
                                    flexShrink: 0,
                                  }}
                                >
                                  {sublink.subIcon}
                                </span>
                                <span className="text-sm font-medium">{sublink.title}</span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </>
                ) : (
                  <Link
                    href={link.url}
                    className="flex items-center justify-center xl:justify-start rounded-xl transition-colors duration-200"
                    style={{
                      padding: "10px 12px",
                      background: isActive ? "rgba(34,211,238,0.10)" : "transparent",
                      color: isActive ? "#22d3ee" : "rgba(255,255,255,0.72)",
                      minHeight: 44,
                    }}
                    onClick={() => handleLinkClick(link.title)}
                  >
                    <span
                      className="relative flex-shrink-0"
                      style={{
                        color: isActive ? "#22d3ee" : "rgba(255,255,255,0.45)",
                        transition: "color 200ms",
                      }}
                    >
                      {link.icon}
                      {/* Icons-only menu on medium screens: a dot instead of the label */}
                      {link.isNew && (
                        <span className="xl:hidden absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-red-500" />
                      )}
                    </span>
                    <span className="hidden xl:flex flex-1 items-center justify-between ml-3">
                      <span className="flex items-center gap-2 text-sm font-medium">
                        {link.title}
                        {link.isNew && <NewBadge />}
                      </span>
                      {isActive && (
                        <span
                          className="rounded-full flex-shrink-0"
                          style={{
                            width: 6,
                            height: 6,
                            background: "#22d3ee",
                            boxShadow: "0 0 6px rgba(34,211,238,0.7)",
                          }}
                        />
                      )}
                    </span>
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* ── Logout ── */}
      <div className="pt-2" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center xl:justify-start rounded-xl transition-all duration-200"
          style={{
            padding: "10px 12px",
            color: "rgba(248,113,113,0.85)",
            minHeight: 44,
          }}
        >
          <LuLogOut size={18} className="flex-shrink-0" />
          <span className="hidden xl:inline text-sm font-medium ml-3">Logout</span>
        </button>
        <p
          className="hidden xl:block text-center text-[11px] mt-1"
          style={{ color: "rgba(255,255,255,0.18)" }}
        >
          PlanetF &copy; {new Date().getFullYear()}
        </p>
      </div>

      {/* Statement of Account Modal */}
      {isStatementModalOpen && (
        <Modal
          isOpen={isStatementModalOpen}
          onRequestClose={closeModal}
          style={createPostModalStyles}
          ariaHideApp={false}
          shouldCloseOnOverlayClick
          shouldCloseOnEsc
          contentLabel="Statement Modal"
          overlayClassName="fixed inset-0 bg-[#00000070] outline-none z-[999]"
          className="w-full h-screen flex items-center justify-center"
        >
          <div className="bg-white px-7 py-6 rounded-2xl flex flex-col gap-10 md:w-[50%] lg:w-[30%] text-[#000] z-50">
            <div className="flex justify-between items-center border-b pb-6">
              <h1 className="text-xl text-center font-semibold">Your Statement of Account</h1>
              <button onClick={closeModal}>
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

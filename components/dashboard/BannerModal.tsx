"use client";
import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, MailWarning } from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { WHATSAPP_CHANNEL_URL, BANNER_BASE_URL } from "@/utils/constants";

type ModalView = "banner" | "emailVerification" | null;

type BannerModalProps = {
  banner?: string;
  userName?: string;
  emailValid?: number;
};

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.25 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

const cardVariants = {
  hidden: { opacity: 0, scale: 0.92, y: 24 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.32, ease: [0.16, 1, 0.3, 1] },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: 12,
    transition: { duration: 0.2, ease: "easeIn" },
  },
};

export const BannerModal = ({ banner, userName, emailValid }: BannerModalProps) => {
  const [view, setView] = useState<ModalView>(null);
  const [imgError, setImgError] = useState(false);
  const hasShown = useRef(false);
  const router = useRouter();

  useEffect(() => {
    if (!banner || hasShown.current) return;
    hasShown.current = true;
    setView("banner");
  }, [banner]);

  const closeBanner = () => {
    setView(null);
    if (emailValid == 0) {
      setTimeout(() => setView("emailVerification"), 350);
    }
  };

  const handleWhatsApp = () => {
    window.open(WHATSAPP_CHANNEL_URL, "_blank");
    closeBanner();
  };

  return (
    <AnimatePresence mode="wait">
      {view === "banner" && (
        <motion.div
          key="banner-overlay"
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm"
          onClick={closeBanner}
        >
          <motion.div
            key="banner-card"
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full sm:max-w-xl bg-white sm:rounded-2xl rounded-t-2xl shadow-2xl overflow-hidden"
          >
            {/* Drag handle (mobile only) */}
            <div className="sm:hidden flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-slate-200" />
            </div>

            {/* Header */}
            <div className="bg-[#164e63] px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-base">
                  👋
                </div>
                <p className="text-white font-semibold text-sm sm:text-base tracking-wide">
                  Hi, {userName}!
                </p>
              </div>
              <button
                onClick={closeBanner}
                aria-label="Close"
                className="text-white/60 hover:text-white hover:bg-white/10 rounded-full p-1 transition-all duration-150 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Banner image */}
            {!imgError && banner && (
              <div className="relative w-full h-[240px] sm:h-[320px] bg-slate-100">
                <Image
                  src={`${BANNER_BASE_URL}${banner}`}
                  alt="Promotional Banner"
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, 576px"
                  onError={() => setImgError(true)}
                />
              </div>
            )}

            {/* Body */}
            <div className="px-5 pt-4 pb-6 flex flex-col gap-3">
              <p className="text-xs sm:text-sm text-slate-500 text-center leading-relaxed">
                Stay up to date with our latest offers and updates.
              </p>

              <button
                onClick={handleWhatsApp}
                className="w-full flex items-center justify-center gap-2.5 bg-[#25D366] hover:bg-[#1ebe5d] active:scale-[0.98] text-white font-semibold text-sm sm:text-base py-3 rounded-xl transition-all duration-200 cursor-pointer shadow-md shadow-green-100"
              >
                <WhatsAppIcon />
                Join Our WhatsApp Channel
              </button>

              <button
                onClick={closeBanner}
                className="w-full text-xs sm:text-sm text-slate-400 hover:text-slate-600 py-2 transition-colors duration-150 cursor-pointer"
              >
                Maybe Later
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {view === "emailVerification" && (
        <motion.div
          key="email-overlay"
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setView(null)}
        >
          <motion.div
            key="email-card"
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="h-1.5 w-full bg-gradient-to-r from-amber-400 to-orange-400" />

            <div className="px-6 pt-7 pb-6 flex flex-col items-center gap-4 text-center">
              <div className="w-16 h-16 rounded-2xl bg-amber-50 flex items-center justify-center">
                <MailWarning className="w-8 h-8 text-amber-500" strokeWidth={1.5} />
              </div>

              <div className="space-y-1.5">
                <h2 className="text-base sm:text-lg font-bold text-slate-800">
                  Email Verification Required
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-[260px]">
                  Verify your email address to unlock all features and keep
                  your account secure.
                </p>
              </div>

              <div className="w-full flex flex-col gap-2.5 pt-1">
                <button
                  onClick={() => router.push("/email-verify")}
                  className="w-full bg-[#164e63] hover:bg-[#0f3d4f] active:scale-[0.98] text-white font-semibold text-sm sm:text-base py-3 rounded-xl transition-all duration-200 cursor-pointer"
                >
                  Verify Email
                </button>
                <button
                  onClick={() => setView(null)}
                  className="w-full text-xs sm:text-sm text-slate-400 hover:text-slate-600 py-2 transition-colors duration-150 cursor-pointer"
                >
                  Later
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 shrink-0">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

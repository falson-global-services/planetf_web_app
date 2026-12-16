"use client";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import logo from "@/images/planetf_logo.svg";
import Image from "next/image";
import { X } from "lucide-react";
import { MenuIcon } from "@/icons/CloseIcon";
import { BULK_DATA_URL } from "@/utils/constants";

type NavLink = {
  id: string;
  label: string;
  href?: string;
  external?: boolean;
};

const navLinks: NavLink[] = [
  { id: "home", label: "Home" },
  { id: "gifts", label: "Gifts" },
  { id: "services", label: "Services" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact us" },
  { id: "bulk-sms", label: "Bulk Data", href: BULK_DATA_URL, external: true },
];

export const Header = () => {
  const user = false;
  const [activeSection, setActiveSection] = useState<string>("home");
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleScrollTo = (id: string) => {
    const section = document.getElementById(id);
    if (section) {
      section.scrollIntoView({ behavior: "smooth" });
    }
    setIsMenuOpen(false);
  };

  useEffect(() => {
    const handleScroll = () => {
      let currentSection = "home";
      navLinks.forEach((link) => {
        if (link.external) return;
        const section = document.getElementById(link.id);
        if (section) {
          const { top } = section.getBoundingClientRect();
          if (top <= 80) {
            currentSection = link.id;
          }
        }
      });
      setActiveSection(currentSection);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="w-full lg:w-11/12 mx-auto sticky top-0 z-50">
      {/* Main navbar bar */}
      <nav className="h-20 lg:rounded-[200px] lg:shadow-customShadow px-3 lg:px-5 bg-white flex items-center justify-between">
        <div>
          <Link href="/" className="w-[68px] md:w-full block">
            <Image src={logo} alt="PlanetF logo" />
          </Link>
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex gap-8 text-sm md:text-base font-medium text-gray-500">
          {navLinks.map((link) =>
            link.external ? (
              <a
                key={link.id}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="transition text-xl text-[#A4A4A4] hover:text-[#164E63]"
              >
                {link.label}
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            ) : (
              <button
                key={link.id}
                onClick={() => handleScrollTo(link.id)}
                className={`transition text-xl ${
                  activeSection === link.id
                    ? "text-[#164E63]"
                    : "hover:text-[#164E63] text-[#A4A4A4]"
                }`}
              >
                {link.label}
              </button>
            )
          )}
        </div>

        {/* Desktop Auth Buttons */}
        <div className="hidden md:flex items-center gap-6">
          {user ? (
            <div>My Profile</div>
          ) : (
            <>
              <Link
                href="/login"
                className="w-fit bg-transparent text-[#222222] text-sm md:text-xl"
              >
                Login
              </Link>
              <Link
                href="/onboarding"
                className="bg-[#F9D206] w-fit whitespace-nowrap rounded-[50px] py-1.5 px-2.5 md:py-4 md:px-6 text-[#222222] text-sm md:text-xl"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle — min 44×44px touch target */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
          className="md:hidden flex items-center justify-center w-11 h-11 rounded-full hover:bg-gray-100 transition-colors"
        >
          {isMenuOpen ? <X size={24} /> : <MenuIcon />}
        </button>
      </nav>

      {/* Mobile dropdown — absolutely positioned so it escapes the 80px nav height */}
      {isMenuOpen && (
        <>
          {/* Backdrop */}
          <div
            className="md:hidden fixed inset-0 top-20 bg-black/20 z-40"
            onClick={() => setIsMenuOpen(false)}
          />

          {/* Menu panel */}
          <div className="md:hidden absolute left-0 right-0 top-full z-50 bg-white shadow-lg rounded-b-2xl px-4 pt-2 pb-6 flex flex-col">
            {navLinks.map((link) =>
              link.external ? (
                <a
                  key={link.id}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full text-left px-3 py-3.5 rounded-xl text-base font-medium transition-colors min-h-[44px] text-gray-600 hover:text-[#164E63] hover:bg-gray-50 active:bg-gray-100"
                >
                  {link.label}
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              ) : (
                <button
                  key={link.id}
                  onClick={() => handleScrollTo(link.id)}
                  className={`w-full text-left px-3 py-3.5 rounded-xl text-base font-medium transition-colors min-h-[44px] ${
                    activeSection === link.id
                      ? "text-[#164E63] bg-cyan-50 font-semibold"
                      : "text-gray-600 hover:text-[#164E63] hover:bg-gray-50 active:bg-gray-100"
                  }`}
                >
                  {link.label}
                </button>
              )
            )}

            {!user && (
              <div className="flex flex-col gap-3 mt-4 pt-4 border-t border-gray-100">
                <Link
                  href="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-center w-full min-h-[48px] rounded-full border-2 border-[#164E63] text-[#164E63] text-base font-semibold transition-colors hover:bg-cyan-50 active:bg-cyan-100"
                >
                  Login
                </Link>
                <Link
                  href="/onboarding"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-center w-full min-h-[48px] rounded-full bg-[#F9D206] text-[#222222] text-base font-semibold transition-colors hover:bg-yellow-400 active:bg-yellow-500"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

"use client";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import logo from "@/images/planetf_logo.svg";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { MenuIcon } from "@/icons/CloseIcon";

type NavLink = {
  id: string;
  label: string;
};

const navLinks: NavLink[] = [
  { id: "home", label: "Home" },
  { id: "services", label: "Services" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact us" },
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
    setIsMenuOpen(false); // close mobile menu
  };

  useEffect(() => {
    const handleScroll = () => {
      let currentSection = "home";
      navLinks.forEach((link) => {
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
    <nav className="w-full lg:w-11/12 mx-auto h-20 lg:rounded-[200px] lg:shadow-customShadow px-3 lg:px-5 sticky top-0 bg-white z-50">
      <div className="flex justify-between items-center h-full">
        <div>
          <Link href="/" className="w-[68px] md:w-full">
            <Image src={logo} alt="logo" />
          </Link>
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex gap-8 text-sm md:text-base font-medium text-gray-500">
          {navLinks.map((link) => (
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
          ))}
        </div>

        {/* Mobile Menu Toggle */}
        <div className="md:hidden">
          <button onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X size={24} /> : <MenuIcon/>}
          </button>
        </div>

        {/* Auth Buttons */}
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
      </div>

      {/* Mobile Nav Menu */}
      {isMenuOpen && (
        <div className="md:hidden mt-3 flex flex-col items-start gap-4 bg-white px-4 py-2 rounded-lg shadow-md">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleScrollTo(link.id)}
              className={`text-sm font-medium ${
                activeSection === link.id
                  ? "text-[#2C3E50] font-semibold"
                  : "text-gray-600"
              }`}
            >
              {link.label}
            </button>
          ))}

          {!user && (
            <div className="flex flex-col gap-2 mt-2 w-full">
              <Link href="/login" className="text-sm text-[#222222]">
                Login
              </Link>
              <Link
                href="/onboarding"
                className="bg-[#F9D206] rounded-[50px] py-2 px-4 text-[#222222] text-sm text-center"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

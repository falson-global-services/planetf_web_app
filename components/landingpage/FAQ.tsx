"use client";

import React, { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import faq from "@/images/faq.svg";
import Image from "next/image";
import { toast } from "sonner";
import emailjs from "emailjs-com";

const faqs = [
  {
    question: "What is PlanetF?",
    answer:
      "PlanetF is a digital platform that allows you to make bill payments, manage subscriptions, and perform financial transactions easily and securely.",
  },
  {
    question: "How can I use PlanetF for bill payments?",
    answer:
      "You can use PlanetF by signing up, adding your payment details, selecting the biller from the available options, and completing your payment instantly.",
  },
  {
    question: "Is PlanetF secure for online payments?",
    answer:
      "Yes, PlanetF uses industry-standard encryption and security protocols to protect your data and ensure secure transactions.",
  },
  {
    question: "What types of utility bills can I pay with PlanetF?",
    answer:
      "You can pay for electricity, water, internet, TV subscriptions, and other supported utilities directly through the PlanetF platform.",
  },
  {
    question: "Can I make recurring payments with PlanetF?",
    answer:
      "Yes, PlanetF allows you to schedule recurring payments so you never miss a due date for your essential services.",
  },
  {
    question: "Is there a fee for using PlanetF?",
    answer:
      "PlanetF charges minimal service fees on certain transactions. Details are shown at checkout before you confirm your payment.",
  },
  {
    question: "How do I get in touch with customer support?",
    answer:
      "You can reach our support team via live chat on the website, through email, or by submitting a message using the form provided below.",
  },
  {
    question: "Can I access PlanetF from my mobile device?",
    answer:
      "Absolutely! PlanetF is optimized for both desktop and mobile use, and a mobile app is also available for download.",
  },
];

export const FAQ = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const handleSubmit = async () => {
    if (!message.trim()) {
      toast.error("Please enter a message.");
      return;
    }

    setLoading(true);

    try {
      const res = await emailjs.send(
        process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID!,
        process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID!,
        {
          message,
          email: "falsonglobe@gmail.com",
        },
        process.env.NEXT_PUBLIC_EMAILJS_USER_ID!
      );

      console.log(res, "res_posp");
      

      setMessage("");
      toast.success("Message sent successfully!");
    } catch (error:any) {
      console.error("Emailsendingerror:", error);
      toast.error(error?.text);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-white lg:py-12 px-3 pb-10">
      <div className="border border-white rounded-br-[30px] lg:w-10/12 mx-auto">
        <h1 className="text-2xl lg:text-4xl text-[#222222] mb-6 lg:mb-20 text-center">
          Frequently asked Questions
        </h1>
        <div className="flex flex-col lg:flex-row justify-between items-center gap-10">
          {/* FAQ Accordion */}
          <div className="flex flex-col gap-4 w-full lg:w-6/12">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="relative bg-white  rounded-lg shadow-faqShadow"
              >
                <div className="absolute inset-0 bg-[#00923F4D] w-4 h-full rounded-tl-lg rounded-bl-lg" />
                <button
                  onClick={() => toggleFAQ(index)}
                  className="w-full px-5 py-5 flex justify-between items-center"
                >
                  <p className="px-5 text-sm md:text-base text-[#222222] font-medium text-left">
                    {faq.question}
                  </p>
                  <span className=" bg-green-700 text-white p-1 rounded-full">
                    {openIndex === index ? (
                      <Minus className="w-5 h-5" />
                    ) : (
                      <Plus className="w-5 h-5" />
                    )}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {openIndex === index && (
                    <motion.div
                      key="content"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                      className="overflow-hidden px-8 pb-4 text-sm text-gray-600"
                    >
                      {faq.answer}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>

          {/* Right illustration and input */}
          <div className="flex flex-col items-center w-full lg:w-1/3">
            <Image
              src={faq}
              alt="FAQ Illustration"
              className="w-[300px] h-auto mb-4"
            />
            <h3 className="text-2xl  text-center mb-2.5">Other Question?</h3>
            <p className="text-base text-center text-[#7F7F7F] mb-4">
              Not satisfied with the FAQ, send us a message.
            </p>
            <div className="flex items-center w-full bg-[#F7F7F7] border border-[#E8E8E8B2] my-10 lg:my-0">
              <input
                type="text"
                placeholder="Type here"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="min-w-0 flex-1  rounded-l-lg py-2 px-3 focus:outline-none"
              />
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="bg-[#E4F7FF] text-[#7F7F7F] px-4 py-2 rounded-r-lg"
              >
                {loading ? "..." : "→"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

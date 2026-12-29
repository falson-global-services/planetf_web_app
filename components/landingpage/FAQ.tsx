"use client";

import emailjs from "emailjs-com";
import { Plus } from "lucide-react";
import React, { useState } from "react";
import { toast } from "sonner";
import css from "./landing.module.css";
import { after, H2, TEAL, WRAP } from "./parts";

const faqs = [
  { question: "What is PlanetF?", answer: "PlanetF is a website and an Android app for paying everyday bills in Nigeria: airtime, data, electricity, TV, exam pins and more. You add money to your wallet once and buy from it." },
  { question: "How do I pay a bill?", answer: "Create an account and add money to your wallet. Choose what you want to buy, check the name and the amount, then enter your PIN." },
  { question: "How do I add money?", answer: "Send money from your bank app to your own PlanetF account number, or pay with your card. Any charge is shown on the Fund Wallet page." },
  { question: "Is PlanetF safe?", answer: "Your connection is encrypted, every order needs your PIN, and the website logs you out when you stop using it. We will never ask for your password, PIN, card details or login code." },
  { question: "What if my order fails?", answer: "The money goes back to your wallet once the provider confirms that the order failed. If it says pending, please don't pay again. We are waiting for the final answer." },
  { question: "Is there a fee?", answer: "Some services have a small fee. You see it before you pay." },
  { question: "Can PlanetF buy for me automatically?", answer: "Yes, for data and airtime. Set up a plan in Never run out, and we remind you or buy it for you every day, week or month." },
  { question: "How do I reach support?", answer: "Use the chat when you are logged in, the contacts at the bottom of this page, or the message box here." },
];

export const FAQ = () => {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      toast.error("Please write your message first.");
      return;
    }
    setLoading(true);
    try {
      await emailjs.send(
        process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID!,
        process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID!,
        { message, email: "falsonglobe@gmail.com" },
        process.env.NEXT_PUBLIC_EMAILJS_USER_ID!
      );
      setMessage("");
      toast.success("Message sent. Thank you.");
    } catch (error) {
      console.error("Emailsendingerror:", error);
      toast.error("Your message was not sent. Please try again, or use the contacts at the bottom of the page.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="questions" className={`${WRAP} grid scroll-mt-[-78px] items-start gap-10 py-20 lg:grid-cols-[1.35fr_1fr] lg:gap-14 lg:py-28`}>
      <div>
        <h2 data-show className={H2}>Common questions</h2>
        <div className="mt-8 grid gap-3">
          {faqs.map((faq, i) => (
            <details key={faq.question} data-show style={after((i % 4) * 80)} name="landing-faq" className="group rounded-[20px] border border-pf-line bg-white transition-colors open:border-transparent open:bg-pf-tint">
              <summary className={`${css.question} flex min-h-[68px] cursor-pointer list-none items-center justify-between gap-5 rounded-[20px] py-3 pl-5 pr-4 text-[1.0625rem] font-medium leading-6 text-pf-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}>
                {faq.question}
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#065F46] text-white transition-transform duration-200 group-open:rotate-45">
                  <Plus size={18} strokeWidth={2.25} aria-hidden="true" />
                </span>
              </summary>
              <p className={`${css.answer} max-w-[60ch] px-5 pb-5 leading-7 text-[#33505A]`}>{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
      <form onSubmit={handleSubmit} data-show data-from="right" className="rounded-[32px] bg-pf-tint p-6 sm:p-8 lg:sticky lg:top-28">
        <h3 className=" text-2xl font-semibold tracking-[-0.015em] text-pf-ink">Another question?</h3>
        <label htmlFor="landing-message" className="mt-1 block leading-7 text-[#33505A]">
          Send us a message, with your phone number or email so we can reply.
        </label>
        <textarea
          id="landing-message"
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="mt-4 block w-full resize-y rounded-2xl border border-pf-field bg-white p-4 text-base leading-6 text-pf-ink focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
        <button type="submit" disabled={loading} className={`${TEAL} mt-3 w-full disabled:opacity-60`}>
          {loading ? "Sending" : "Send message"}
        </button>
      </form>
    </section>
  );
};

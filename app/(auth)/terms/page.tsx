import { LegalPage, LegalSection } from "@/components/legal/LegalPage";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms and Conditions | PlanetF", description: "The rules for using PlanetF: your account, payments, refunds and each service." };

const sections: LegalSection[] = [
  {
    id: "agreement",
    title: "Our agreement",
    body: [
      "PlanetF is owned and run by Falson Global Services in Nigeria. These terms are the agreement between you and us when you use our website, mobile app, support chat, gift pages or reseller API. If you do not agree with them, please do not use PlanetF.",
      "You must be 18 or older to open an account. If you open an account for a business, you confirm that you are allowed to act for it.",
    ],
  },
  {
    id: "account",
    title: "Your account",
    body: [
      [
        "Give us true and complete details, and keep them up to date.",
        "Use your own account. Do not share it, sell it or open accounts with someone else's details.",
        "Keep your password, transaction PIN and login codes secret. We will never ask you for them.",
        "Tell us at once if you think someone else has used your account.",
      ],
      "You are responsible for orders made with your correct PIN, unless we caused the problem or you had already told us that your account was not safe.",
    ],
  },
  {
    id: "verify",
    title: "Verifying your identity",
    body: [
      "We may ask for your BVN, your NIN or a face check before you use some services, or when your balance or spending reaches a limit. Until you verify, some services may stay closed to you. If there is a fee for a check, we show it before you pay.",
      "We may set limits on how much, or how often, an account can buy. This protects customers from fraud.",
    ],
  },
  {
    id: "wallet",
    title: "Your wallet",
    body: [
      [
        "You can add money by bank transfer, card or the other ways shown on the Fund Wallet page. Any charge is shown there.",
        "Money in your main wallet is for buying on PlanetF and for sending to other PlanetF customers. We do not pay it out to a bank account.",
        "Bonus and commission can be withdrawn to a bank account where the option is shown. We check each request before we pay it.",
        "PlanetF is not a bank, and your wallet does not earn interest.",
        "If a deposit is credited by mistake, or a payment is reversed by the bank, we may correct your balance. We will tell you why.",
        "If you want to close your account, please use your balance first, or contact us about it.",
      ],
    ],
  },
  {
    id: "buying",
    title: "Buying on PlanetF",
    body: [
      [
        "Check the number, meter, smartcard, plan and price before you enter your PIN.",
        "Prices can change. You pay the price shown when you confirm.",
        "Most orders arrive in seconds, but some depend on a network or provider and take longer.",
        "If an order says pending, please do not pay again. We are still waiting for the provider's final answer, and paying again may charge you twice.",
      ],
    ],
  },
  {
    id: "refunds",
    title: "Refunds",
    body: [
      [
        "If an order fails and the provider confirms that it was not delivered, we return the money to your wallet.",
        "While an order is pending, we wait for the provider's final answer before we refund. This stops an order being both delivered and refunded.",
        "Orders that were delivered cannot be refunded. This includes orders sent to a wrong number, meter or smartcard that you entered. Contact us quickly and we will ask the provider, but we cannot promise that they will return it.",
        "Refunds go to your PlanetF wallet.",
        "eSIMs, virtual numbers and gifts have their own rules below.",
      ],
      "If something looks wrong, contact us as soon as you can with the transaction reference. Nothing in these terms takes away the rights you have under Nigerian consumer law.",
    ],
  },
  {
    id: "bills",
    title: "Airtime, data, electricity, TV and pins",
    body: [
      [
        "Networks and providers set the rules for their own plans, such as how long data lasts and who can use it.",
        "Electricity tokens are for the meter number you entered. Keep your token until you have loaded it.",
        "Education and recharge card pins are secret. Once a pin has been shown to you, it cannot be returned.",
        "For betting top-ups, you must be 18 or older and check the account name before you pay.",
      ],
    ],
  },
  {
    id: "a2c",
    title: "Airtime to cash",
    body: [
      [
        "The rate and the amount you will receive are shown before you confirm. Rates change.",
        "Send only airtime that belongs to you, from the number you entered.",
        "We pay after the airtime is confirmed, to your wallet or to the bank account you chose. Check the account name first, because we may not be able to recover money sent to a wrong account.",
        "We may hold a payment while we check airtime that looks stolen or fraudulent.",
      ],
    ],
  },
  {
    id: "gift-rules",
    title: "Gift vouchers and giveaways",
    body: [
      [
        "You pay for a gift when you send it. Anyone who has the link can open it, unless you lock it to a number or add a PIN, so share it carefully.",
        "Each gift shows when it expires. If nobody uses it by then, the money returns to the sender's wallet.",
        "If the person chooses something cheaper than the gift, the unused part returns to the sender's wallet.",
        "A gift that has been used cannot be cancelled.",
        "In a giveaway, each person can claim once. We may refuse claims that try to cheat.",
        "Do not add messages or photos that are illegal, abusive or that you have no right to use. We may remove them.",
      ],
    ],
  },
  {
    id: "refills",
    title: "Never run out and My People",
    body: [
      [
        "With Never run out, you choose whether we only remind you or buy for you on the day. When you choose to buy, you allow us to charge your wallet each time.",
        "Keep enough money in your wallet. If there is not enough, we cannot buy.",
        "You can pause or stop a plan at any time before the next purchase.",
        "In My People, please save only people who would be happy for you to do so.",
      ],
    ],
  },
  {
    id: "rewards",
    title: "Refer and earn, bonuses and cashback",
    body: [
      [
        "A referral bonus is paid when the person you invited joins with your link and meets the conditions shown on the Refer page.",
        "Bonuses and cashback can change or stop, but this does not affect what you have already earned.",
        "We may cancel rewards gained with fake accounts, by inviting yourself or by other cheating.",
      ],
    ],
  },
  {
    id: "esim",
    title: "Global eSIM",
    body: [
      "This service may not be open to everyone yet. When it is:",
      [
        "Check that your phone is unlocked and supports eSIM before you buy. We show you how.",
        "The eSIM gives you mobile data in the places listed on the plan. It does not come with a Nigerian number.",
        "Speed and coverage depend on the networks in each country.",
        "An eSIM that was never installed or used may be refunded. Ask for it in My eSIMs while the refund button is shown. We check first, then return the money to your wallet.",
        "Once it is installed or used, it cannot be refunded, except where the fault is ours or the law says so.",
        "Do not share the install code. It normally works on one phone only.",
      ],
    ],
  },
  {
    id: "numbers",
    title: "Virtual numbers",
    body: [
      "This service may not be open to everyone yet. When it is:",
      [
        "You get a foreign number for a short time, to receive one code by SMS from the app you chose. It is not your number to keep, and it cannot receive another code later.",
        "Do not use it for an account you cannot afford to lose. Add your own email or another way to log in.",
        "If no code comes, or you cancel in time, we return your money after the provider confirms it. If a code has arrived, the order is complete and cannot be refunded.",
        "We cannot promise that every app will accept the number. Follow the rules of the app you use it with.",
        "You must not use a number to pretend to be someone else, hide a crime, cheat people, send spam, or open bank or payment accounts.",
        "There is a daily limit, and we may ask you to verify your identity first. If a number is misused, we may close your account and give the details to the authorities.",
      ],
    ],
  },
  {
    id: "checks",
    title: "Business name checks and NIN services",
    body: ["Use these services only for a lawful reason, and only for your own NIN or with the owner's permission. The results come from official or partner records. We cannot change those records or promise that they are free of mistakes. You pay for the search, so the fee is not returned because of what the result says."],
  },
  {
    id: "business",
    title: "Business accounts",
    body: ["The business owner pays from their wallet and chooses who receives what. The owner must have the right to add each member of staff, and must remove people who should no longer receive anything."],
  },
  {
    id: "resellers",
    title: "Resellers and the API",
    body: [
      [
        "Reseller fees are shown before you pay.",
        "Keep your API key secret. You are responsible for orders made with it.",
        "You are responsible to your own customers, including your prices and your support.",
        "Do not overload or attack our system, or say that you are PlanetF.",
        "We may limit or stop API access when we see fraud, misuse or a safety risk.",
      ],
    ],
  },
  {
    id: "notallowed",
    title: "What is not allowed",
    body: [
      [
        "Fraud, money laundering, or using stolen cards, accounts or airtime.",
        "Using someone else's identity.",
        "Trying to break into PlanetF, get around its limits or copy it.",
        "Using robots to create accounts, claim rewards or buy, except through our API.",
        "Threatening or abusing our staff or other customers.",
      ],
      "If we see this, we may stop an order, limit or close the account, and hold the money involved while we check. We may report it to the bank, the police or a regulator. If you think we made a mistake, contact us and we will look at it again.",
    ],
  },
  {
    id: "service",
    title: "Keeping PlanetF running",
    body: [
      "We work to keep PlanetF open all day, every day, but there will be faults and maintenance, and networks can fail. We may change or stop a service. If you have paid for something we can no longer deliver, we will refund it.",
    ],
  },
  {
    id: "responsibility",
    title: "Our responsibility to you",
    body: [
      "If we fail to deliver what you paid for, we will deliver it or refund it. As far as the law allows, we are not responsible for losses we could not reasonably expect, for faults of networks, banks and providers that we do not control, or for mistakes in the details you entered.",
      "We do not limit our responsibility where the law does not allow it, including for fraud or for our own serious carelessness.",
    ],
  },
  {
    id: "messages",
    title: "Messages from us",
    body: ["We send messages about your account, orders and safety, because the service needs them. We send offers by email only if you agreed, and every offer has a way to stop. Our support chat may be answered by a computer assistant (AI) or by our staff."],
  },
  {
    id: "law",
    title: "Law and complaints",
    body: [
      "Please contact us first, because most problems can be solved quickly. These terms follow the laws of the Federal Republic of Nigeria. You can also complain to the Federal Competition and Consumer Protection Commission (FCCPC), or go to a Nigerian court.",
    ],
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: ["When we change these terms, we will put the new version and its date on this page. If a change is important, we will tell you on the website, in the app or by email before it starts. A change does not affect orders you have already made."],
  },
  {
    id: "contact-us",
    title: "Contact us",
    body: ["Use the contact details at the bottom of this page, or Chat when you are logged in. For a problem with an order, please include the transaction reference."],
  },
];

export default function Terms() {
  return (
    <LegalPage
      title="Terms and Conditions"
      updated="28 December 2026"
      intro="These are the rules for using PlanetF. We have written them in plain English so you know what to expect from us, and what we expect from you."
      short={[
        "Check the number, plan and price before you enter your PIN.",
        "If an order is pending, please do not pay again.",
        "Failed orders are refunded to your wallet once the provider confirms them.",
        "Delivered orders, including those sent to a wrong number, cannot be refunded.",
        "Never share your password, PIN or login code with anyone.",
      ]}
      sections={sections}
      other={{ href: "/privacy", label: "Privacy Policy" }}
    />
  );
}

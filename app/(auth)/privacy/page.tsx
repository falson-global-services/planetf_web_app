import { LegalPage, LegalSection } from "@/components/legal/LegalPage";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy | PlanetF", description: "What PlanetF knows about you, why, who sees it, and your choices." };

const sections: LegalSection[] = [
  {
    id: "who",
    title: "Who we are",
    body: [
      "PlanetF is owned and run by Falson Global Services in Nigeria. In this policy, \"we\", \"us\" and \"PlanetF\" mean Falson Global Services. We decide how your personal information is used, and we are responsible for it under the Nigeria Data Protection Act 2023.",
      "This policy covers our website, our mobile app, our support chat, our gift pages and our reseller API.",
    ],
  },
  {
    id: "collect",
    title: "What we collect",
    body: [
      "What we hold depends on what you use:",
      [
        "Your account: name, username, email address, phone number, date of birth, address, profile picture, and your password and transaction PIN.",
        "Your identity: your BVN or NIN when you verify, and the name, date of birth and photo that belong to it. In the app, we may also ask for a selfie and compare it with your ID photo.",
        "Your money: wallet balance, deposits, purchases, transfers, refunds, bonuses, commission, and the bank account you give us for a withdrawal or an airtime to cash payment.",
        "Your orders: the phone, meter, smartcard or exam details you type in, and the name or address the provider sends back so you can check it is right.",
        "Your device and connection: internet (IP) address, the town or state it points to, device and browser type, and login times.",
        "Your messages to us: support chats, tickets, calls and emails.",
      ],
      "When you pay by card, you type your card details on the payment company's own form. We do not receive or keep your full card number or CVV.",
    ],
  },
  {
    id: "features",
    title: "Extra information some services need",
    body: [
      [
        "Gift vouchers and giveaways: the gift, your message, the name you sign with, any photo you add, the recipient's name and number, and the phone number, IP address and device used to claim it.",
        "My People: the names, phone numbers and birthdays (day and month) you save, so we can remind you.",
        "Never run out: the numbers and plans you choose, and when to remind you or buy for you.",
        "Refer and earn: who invited whom, and the bonus paid.",
        "Business accounts: the staff you add, their numbers, what they may receive, and what they received.",
        "Reseller and agent accounts: business details, date of birth, address, website, and your API activity.",
        "Business name checks and NIN services: the business or NIN details you enter, and the result.",
        "Global eSIM, when available: your plan, the eSIM's number and install code, and how much data is used. We do not see the websites you visit or what you do online.",
        "Virtual numbers, when available: the number you received, the app you chose, and the SMS code sent to that number.",
      ],
    ],
  },
  {
    id: "others",
    title: "Information about other people",
    body: [
      "When you send a gift, save someone in My People or add staff to a business account, you give us their details. Please do this only if they would be happy with it. We use their details only for the service you asked for, and we do not add them to our marketing.",
      "If someone gave us your details and you want them removed, contact us and we will help.",
    ],
  },
  {
    id: "why",
    title: "Why we use it",
    body: [
      [
        "To give you what you asked for: open your account, take payments, deliver orders, make refunds and answer support requests. We need this to keep our agreement with you.",
        "To follow the law: confirm who you are, keep financial records, and answer lawful requests.",
        "To keep PlanetF safe: stop fraud, stolen accounts and misuse, set limits, and fix faults. This is in your interest and ours.",
        "To tell you about offers by email, only when you have agreed. You can stop at any time.",
      ],
      "We do not sell your personal information.",
    ],
  },
  {
    id: "identity",
    title: "BVN, NIN and face checks",
    body: [
      "We use your BVN or NIN only to confirm who you are, to follow the rules for wallets, to create your own bank account number for funding, and to prevent fraud. Your BVN does not give us access to your bank account or your money.",
      "A computer compares the selfie with the ID photo and gives a score. If the result is not clear, one of our staff looks at it. You can ask for a person to review a check that you failed.",
      "When a face check needs a staff review, we keep the selfie and ID photo only for that review, and remove them within about 60 days.",
    ],
  },
  {
    id: "share",
    title: "Who we share it with",
    body: [
      "We share only what each one needs:",
      [
        "Networks and service providers that deliver your order, such as mobile, electricity, TV, exam, eSIM and virtual number providers.",
        "Banks and payment companies that take your deposits or send your payments.",
        "Identity checking companies that confirm a BVN, a NIN or a face.",
        "Companies that run our technology: hosting, email, SMS, app notifications, support chat and finding the town behind an IP address.",
        "Advertising partners: we may use the Meta (Facebook) pixel on a few public pages, such as sign-up and gifts, to see which adverts work. We set it up so that it does not read what you type or see your transactions.",
        "The police, courts and regulators, when the law requires it or to report fraud.",
      ],
      "A gift recipient sees the name, message and photo you added. When you send money to another PlanetF customer, they see your name or username.",
    ],
  },
  {
    id: "abroad",
    title: "Information outside Nigeria",
    body: ["Some of the companies we use store or handle information in other countries. When this happens, we share only what is needed and follow the rules in the Nigeria Data Protection Act for sending information abroad."],
  },
  {
    id: "keep",
    title: "How long we keep it",
    body: [
      "We keep information only for as long as we need it:",
      [
        "Account details: while your account is open.",
        "Transactions and identity records: for as long as financial, tax and anti-fraud laws require, even after an account is closed.",
        "Selfies and ID photos kept for a staff review: about 60 days at most.",
        "Codes received on a virtual number: 24 hours. The number and the order stay in your records.",
        "Your choice about email offers: kept as proof of what you agreed to.",
      ],
      "After that, we delete the information or change it so it no longer points to you.",
    ],
  },
  {
    id: "safe",
    title: "How we protect it",
    body: [
      "We use an encrypted connection, limit what each member of staff can see, keep a record of staff activity, and log you out of the website when you are not using it. eSIM install codes and virtual number codes are stored encrypted, and our staff pages do not show virtual number codes.",
      "No system is perfectly safe. If a breach puts you at high risk, we will tell you and the Nigeria Data Protection Commission, as the law requires.",
      "We will never ask for your password, transaction PIN, card details or login code by phone, chat or email. If someone does, it is not us.",
    ],
  },
  {
    id: "device",
    title: "What we save on your device",
    body: [
      "We use a cookie to keep you logged in, and your browser's storage to remember small choices, such as hiding your balance or folding the menu. The website cannot keep you logged in without the login cookie. You can clear these at any time in your browser. The Meta pixel, when used, sets its own cookies.",
    ],
  },
  {
    id: "rights",
    title: "Your rights",
    body: [
      "Under the Nigeria Data Protection Act, you can ask us to:",
      [
        "tell you what we hold about you and give you a copy",
        "correct what is wrong",
        "delete what we no longer need",
        "limit or stop some uses, including marketing",
        "give you your information in a form you can take elsewhere",
        "have a person review a decision made only by a computer",
      ],
      "You can also take back a permission you gave. This does not change what was done before. We may need to confirm who you are first, and we must keep some records by law.",
      "If you are not happy with our answer, you can complain to the Nigeria Data Protection Commission (NDPC).",
    ],
  },
  {
    id: "children",
    title: "Children",
    body: ["PlanetF accounts are for people aged 18 and over. We do not knowingly open accounts for children. If you think a child has given us their information, please tell us and we will remove it."],
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: ["When we change this policy, we will put the new version and its date on this page. If a change is important, we will also tell you on the website, in the app or by email before it starts."],
  },
  {
    id: "contact-us",
    title: "Contact us",
    body: ["Use the contact details at the bottom of this page, or Chat when you are logged in. Please start your message with \"Privacy request\" so it reaches the right person."],
  },
];

export default function PrivacyPolicy() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="28 December 2026"
      intro="This page explains what PlanetF knows about you, why we need it, who sees it, and the choices you have."
      short={[
        "We collect what we need to run your account, deliver your orders and keep your money safe.",
        "We do not sell your personal information.",
        "We send offers by email only if you agreed, and you can stop at any time.",
        "We will never ask for your password, PIN, card details or login code.",
        "You can ask to see, correct or delete your information.",
      ]}
      sections={sections}
      other={{ href: "/terms", label: "Terms and Conditions" }}
    />
  );
}

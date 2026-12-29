import { ExampleCode, LanguageChoice, PlainCode, SignatureCode } from "@/components/developers/Code";
import { Contents, Group } from "@/components/developers/Contents";
import { ACCOUNT, BASE, COLLECT, ERRORS, Field, MORE, PINS, SELL, Service, WEBHOOK } from "@/components/developers/content";
import Layout from "@/components/landingpage/Layout";
import css from "@/components/landingpage/landing.module.css";
import { after, LINK, ON_LIGHT, TEAL, WRAP } from "@/components/landingpage/parts";
import { CheckCircle2, Clock3, Download, XCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import React from "react";

export const metadata: Metadata = {
  title: "Developers: the PlanetF API",
  description: "Sell airtime, data, TV, electricity and betting from your own website or app. Exam pins, eSIMs and virtual numbers too. A guide and ready code for every service.",
};

const link = (s: Service) => ({ id: s.id, title: s.title });
const GROUPS: Group[] = [
  {
    title: "Start here",
    links: [
      { id: "start", title: "Get started" },
      { id: "answers", title: "Delivered, pending, failed" },
      { id: "safety", title: "Keep your key safe" },
      { id: "postman", title: "Use it in Postman" },
    ],
  },
  { title: "Airtime, data and bills", links: SELL.map(link) },
  { title: "Pins", links: PINS.map(link) },
  { title: "eSIM, numbers and more", links: MORE.map(link) },
  { title: "Collect payments", links: COLLECT.map(link) },
  { title: "Your account", links: ACCOUNT.map(link) },
  {
    title: "Go live",
    links: [
      { id: "webhooks", title: "Webhooks" },
      { id: "errors", title: "Errors" },
      { id: "checklist", title: "Before you go live" },
      { id: "more", title: "Not in the API yet" },
    ],
  },
];

const H2 = "text-balance text-[1.625rem] font-semibold leading-tight tracking-[-0.02em] text-pf-ink sm:text-[2rem]";
const TEXT = "max-w-[65ch] leading-7 text-[#33424A]";
// globals.css already keeps 150px free above every jump
const PART = "scroll-mt-4 lg:scroll-mt-[-30px]";

const Name = ({ children }: { children: React.ReactNode }) => <code className="rounded-md bg-pf-soft px-1.5 py-0.5 font-mono text-[0.875em] text-pf-ink [overflow-wrap:anywhere]">{children}</code>;

const Steps = ({ steps }: { steps: React.ReactNode[] }) => (
  <ol className="flex max-w-[65ch] flex-col gap-3">
    {steps.map((s, i) => (
      <li key={i} className="flex gap-3 leading-7 text-[#33424A]">
        <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-pf-gold text-sm font-semibold text-pf-ink">
          {i + 1}
        </span>
        <span className="min-w-0">{s}</span>
      </li>
    ))}
  </ol>
);

const Fields = ({ fields }: { fields: Field[] }) => (
  <div>
    <h3 className="font-semibold text-pf-ink">What to send</h3>
    <dl className="mt-2 divide-y divide-pf-line border-y border-pf-line">
      {fields.map((f) => (
        <div key={f.name} className="py-3">
          <dt>
            <Name>{f.name}</Name>
            {f.optional && <span className="ml-2 text-sm text-pf-muted">optional</span>}
          </dt>
          <dd className="mt-1.5 text-[15px] leading-6 text-pf-muted">{f.text}</dd>
        </div>
      ))}
    </dl>
  </div>
);

const Notes = ({ notes }: { notes: string[] }) => (
  <ul className="flex max-w-[65ch] list-disc flex-col gap-2 rounded-2xl bg-pf-tint py-4 pl-9 pr-5 text-[15px] leading-6 text-[#33424A]">
    {notes.map((n) => (
      <li key={n}>{n}</li>
    ))}
  </ul>
);

const ServicePart = ({ s }: { s: Service }) => (
  <section id={s.id} aria-labelledby={`${s.id}-title`} className={PART}>
    <h2 id={`${s.id}-title`} className={H2}>
      {s.title}
    </h2>
    <p className={`mt-3 text-[1.0625rem] ${TEXT}`}>{s.intro}</p>
    <div className="mt-6 grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] xl:gap-10">
      <div className="flex min-w-0 flex-col gap-7">
        <Steps steps={s.steps} />
        <Fields fields={s.fields} />
        {s.notes && <Notes notes={s.notes} />}
      </div>
      <div className="flex min-w-0 flex-col gap-4 xl:sticky xl:top-28 xl:self-start">
        {s.examples.map((e) => (
          <ExampleCode key={e.title} example={e} />
        ))}
      </div>
    </div>
  </section>
);

const STATES = [
  { icon: CheckCircle2, color: "text-pf-good", title: "Delivered", text: "success is 1 and the message is “Transaction Successful instantly”. Your customer has it." },
  { icon: Clock3, color: "text-pf-wait", title: "Pending", text: "success is 1 and the message is “Transaction is pending”. We are waiting for the network. Don't send it again and don't refund your customer yet: wait for the final result." },
  { icon: XCircle, color: "text-pf-bad", title: "Not accepted", text: "success is 0, or there is no success in the answer. The message says why. Nothing was ordered." },
];

export default function Developers() {
  return (
    <Layout>
      <section className={`${css.sky} -mt-[88px] rounded-b-[32px] pt-[88px] lg:rounded-b-[56px]`}>
        <div className={`${WRAP} grid items-center gap-10 pb-14 pt-10 sm:pt-14 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:pb-20`}>
          <div className={css.first}>
            <h1 className="text-balance text-[2.25rem] font-semibold leading-[1.1] tracking-[-0.03em] text-[#0C3442] sm:text-[3rem] lg:text-[3.5rem]">Sell airtime, data and bills from your own app</h1>
            <p className="mt-5 max-w-[34rem] text-[1.0625rem] leading-7 text-[#33424A] sm:text-lg sm:leading-8">One API for airtime, data, TV, electricity, betting, exam pins, eSIMs and more, paid from your PlanetF wallet.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/user/documentation" prefetch={false} className={TEAL}>
                Get your API key
              </Link>
              <a href="#start" className={`${ON_LIGHT} bg-white/60`}>
                Read the guide
              </a>
            </div>
          </div>
          <div className={`${css.first} min-w-0`} style={after(200)}>
            <PlainCode
              title="Buy ₦500 MTN airtime"
              text={`POST ${BASE}/pay

{
  "service": "airtime",
  "coded": "m",
  "phone": "08030000000",
  "amount": 500
}

→ "Transaction Successful instantly"`}
            />
          </div>
        </div>
      </section>

      <LanguageChoice>
        <div className={`${WRAP} pb-24 pt-6 lg:grid lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-12 lg:pt-16`}>
          <Contents groups={GROUPS} />
          <div className="mt-10 flex min-w-0 flex-col gap-20 lg:mt-0 lg:gap-28">
            <section id="start" aria-labelledby="start-title" className={PART}>
              <h2 id="start-title" className={H2}>
                Get started
              </h2>
              <div className="mt-6 grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] xl:gap-10">
                <div className="flex min-w-0 flex-col gap-7">
                  <Steps
                    steps={[
                      <>
                        Create a PlanetF account and{" "}
                        <Link href="/user/upgrade" prefetch={false} className={LINK}>
                          become a reseller
                        </Link>
                        .
                      </>,
                      <>
                        When we approve you, copy your key from{" "}
                        <Link href="/user/documentation" prefetch={false} className={LINK}>
                          your API key page
                        </Link>
                        .
                      </>,
                      "Add money to your PlanetF wallet. Every order is paid from it.",
                      "Ask for your balance, like in the example. If you see your wallet, you are connected.",
                    ]}
                  />
                  <div className={`flex flex-col gap-3 ${TEXT}`}>
                    <p>
                      Every request is a <Name>POST</Name> to <Name>{BASE}</Name> plus the path, such as <Name>/pay</Name>.
                    </p>
                    <p>
                      Put your key in the <Name>Authorization</Name> header. Send the key alone, without the word Bearer.
                    </p>
                    <p>You can send up to 60 requests a minute.</p>
                  </div>
                </div>
                <div className="min-w-0">
                  <ExampleCode example={ACCOUNT[0].examples[0]} />
                </div>
              </div>
            </section>

            <section id="answers" aria-labelledby="answers-title" className={PART}>
              <h2 id="answers-title" className={H2}>
                Delivered, pending, failed
              </h2>
              <p className={`mt-3 ${TEXT}`}>
                Every answer has a <Name>message</Name>. Orders also have a <Name>ref</Name>: save it, it is how you find the order again.
              </p>
              <ul className="mt-6 max-w-[760px] divide-y divide-pf-line border-y border-pf-line">
                {STATES.map(({ icon: Icon, color, title, text }) => (
                  <li key={title} className="flex gap-4 py-5">
                    <Icon size={24} strokeWidth={1.75} aria-hidden="true" className={`mt-0.5 shrink-0 ${color}`} />
                    <div>
                      <h3 className="font-semibold text-pf-ink">{title}</h3>
                      <p className="mt-1 leading-7 text-[#33424A]">{text}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="mt-6 max-w-[760px] rounded-2xl bg-[#FFF6CC] px-5 py-4 leading-7 text-pf-ink">
                <strong className="font-semibold">No answer at all?</strong> Your connection may have stopped after we took the order. Look for it in your{" "}
                <a href="#account" className={LINK}>
                  transactions
                </a>{" "}
                before you send it again, or your customer may get it twice.
              </div>
            </section>

            <section id="safety" aria-labelledby="safety-title" className={PART}>
              <h2 id="safety-title" className={H2}>
                Keep your key safe
              </h2>
              <p className={`mt-3 ${TEXT}`}>Anyone who has your key can spend the money in your wallet.</p>
              <ul className={`mt-4 flex list-disc flex-col gap-2 pl-5 ${TEXT}`}>
                <li>Call our API from your server only. Never put the key in a mobile app or in the code of a web page.</li>
                <li>Keep it in your server&apos;s settings, not in your code or on GitHub.</li>
                <li>Never send it in a chat or an email. We will never ask you for it.</li>
                <li>On your side, check that your customer has paid before you send us the order.</li>
                <li>If the key leaks, contact us at once for a new one.</li>
              </ul>
            </section>

            <section id="postman" aria-labelledby="postman-title" className={PART}>
              <h2 id="postman-title" className={H2}>
                Use it in Postman
              </h2>
              <p className={`mt-3 ${TEXT}`}>Every request on this page is ready in one file, with its example answer.</p>
              <div className="mt-5">
                <Steps
                  steps={[
                    "Download the file.",
                    "In Postman, choose Import and pick the file.",
                    <>
                      Open the collection, then its Variables, and put your key in <Name>api_key</Name>.
                    </>,
                    "Send Your balance first. Requests to /pay are real orders, paid from your wallet.",
                  ]}
                />
              </div>
              <a href="/developers/planetf.postman_collection.json" download="planetf.postman_collection.json" className={`${TEAL} mt-7 w-full sm:w-auto`}>
                <Download size={20} aria-hidden="true" />
                Download for Postman
              </a>
            </section>

            {[...SELL, ...PINS, ...MORE, ...COLLECT, ...ACCOUNT].map((s) => (
              <ServicePart key={s.id} s={s} />
            ))}

            <section id="webhooks" aria-labelledby="webhooks-title" className={PART}>
              <h2 id="webhooks-title" className={H2}>
                Webhooks
              </h2>
              <p className={`mt-3 text-[1.0625rem] ${TEXT}`}>Give us an address on your server, and we tell you when an order is delivered, failed or reversed.</p>
              <div className="mt-6 grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] xl:gap-10">
                <div className="flex min-w-0 flex-col gap-7">
                  <Steps
                    steps={[
                      <>
                        Send your <Name>https://</Name> address to <Name>/webhook</Name>.
                      </>,
                      "Save the secret from the answer. We show it only once.",
                      "When we call your address, check the signature with the secret. Ignore the call if it is wrong.",
                      "Update the order with that reference, then answer with code 200.",
                    ]}
                  />
                  <Notes
                    notes={[
                      "The status is delivered, successful, failed, reversed or cancelled.",
                      "If your server doesn't answer, we try again after 1, 5, 15, 30 and 60 minutes.",
                      "The same message can come twice. Use the reference, so you act on it only once.",
                      "Setting an address again gives a new secret. An empty url turns webhooks off.",
                    ]}
                  />
                </div>
                <div className="flex min-w-0 flex-col gap-4">
                  <ExampleCode example={WEBHOOK} />
                  <PlainCode
                    title="What we send you"
                    text={`X-PlanetF-Signature: 5f2b…

{
  "event": "transaction.delivered",
  "reference": "R17984530071482",
  "status": "delivered",
  "product": "MTNairtime",
  "description": "Resell MTNairtime of 500 on 08030000000",
  "amount": 500,
  "token": null,
  "date": "2026-12-29 10:15:02"
}`}
                  />
                  <SignatureCode />
                </div>
              </div>
            </section>

            <section id="errors" aria-labelledby="errors-title" className={PART}>
              <h2 id="errors-title" className={H2}>
                Errors
              </h2>
              <p className={`mt-3 ${TEXT}`}>
                If the answer has <Name>service_closed</Name>, that service is closed for now, or not open yet. Read <Name>success</Name> and <Name>message</Name>, not only the HTTP code: a refused order can still come with code 200.
              </p>
              <dl className="mt-6 max-w-[760px] divide-y divide-pf-line border-y border-pf-line">
                {ERRORS.map(([message, help]) => (
                  <div key={message} className="grid gap-1 py-4 sm:grid-cols-2 sm:gap-6">
                    <dt className="font-medium leading-7 text-pf-ink">{message}</dt>
                    <dd className="leading-7 text-[#33424A]">{help}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section id="checklist" aria-labelledby="checklist-title" className={PART}>
              <h2 id="checklist-title" className={H2}>
                Before you go live
              </h2>
              <p className={`mt-3 ${TEXT}`}>There is no test mode, so test with small orders to your own number. They use real money from your wallet.</p>
              <div className="mt-5">
                <Steps
                  steps={[
                    "Buy ₦100 airtime for your own phone, and check that it arrives.",
                    "Send a wrong code on purpose, and check that your customer sees a clear message.",
                    "Check that a pending order stays pending on your side until the final result.",
                    "Press your own buy button twice, fast. Only one order must reach us.",
                    "Set a warning for when your wallet runs low.",
                  ]}
                />
              </div>
            </section>

            <section id="more" aria-labelledby="more-title" className={PART}>
              <h2 id="more-title" className={H2}>
                Not in the API yet
              </h2>
              <p className={`mt-3 ${TEXT}`}>
                Airtime for other countries, business checks and money transfers to PlanetF users are only in your{" "}
                <Link href="/user" prefetch={false} className={LINK}>
                  PlanetF account
                </Link>{" "}
                for now. Do you need one of them in your app?{" "}
                <a href="#contact" className={LINK}>
                  Tell us
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </LanguageChoice>
    </Layout>
  );
}

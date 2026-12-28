import Layout from "@/components/landingpage/Layout";
import Link from "next/link";
import React from "react";

export type LegalSection = {
  id: string;
  title: string;
  /** a string is a paragraph, a list is bullets */
  body: (string | string[])[];
};

type Props = {
  title: string;
  updated: string;
  intro: string;
  /** the points most people look for, before the full text */
  short: string[];
  sections: LegalSection[];
  other: { href: string; label: string };
};

const link = "text-[#164E63] font-semibold underline underline-offset-4 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#164E63]";

/** One page for the Privacy Policy and the Terms, so both read the same way. */
export const LegalPage = ({ title, updated, intro, short, sections, other }: Props) => (
  <Layout>
    <div className="mx-auto w-full max-w-6xl px-5 pb-20 pt-12 text-[#1F2D33] lg:pt-20">
      <header className="max-w-3xl">
        <h1 className="text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">{title}</h1>
        <p className="mt-3 text-[#56666D]">Last updated {updated}</p>
        <p className="mt-6 text-base leading-7 sm:text-lg sm:leading-8">{intro}</p>
      </header>

      <section aria-labelledby="short" className="mt-8 max-w-3xl rounded-2xl border border-[#D7E3E6] bg-white p-5 sm:p-6">
        <h2 id="short" className="text-lg font-semibold">
          The short version
        </h2>
        <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 leading-7">
          {short.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>

      <div className="mt-12 grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16">
        <nav aria-labelledby="contents" className="lg:sticky lg:top-28 lg:max-h-[calc(100vh-8rem)] lg:self-start lg:overflow-y-auto">
          <h2 id="contents" className="font-semibold">
            On this page
          </h2>
          <ol className="mt-2 flex flex-col">
            {sections.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="flex min-h-[44px] items-center gap-2 rounded text-[15px] leading-6 text-[#3F5158] hover:text-[#164E63] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#164E63] lg:min-h-[36px] lg:py-1.5 lg:text-sm lg:leading-5">
                  <span className="w-6 shrink-0 tabular-nums">{i + 1}.</span>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="flex min-w-0 max-w-[70ch] flex-col gap-10">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id}>
              <h2 className="text-xl font-semibold leading-8 sm:text-2xl">
                {i + 1}. {s.title}
              </h2>
              <div className="mt-3 flex flex-col gap-3 leading-7">
                {s.body.map((part, n) =>
                  typeof part === "string" ? (
                    <p key={n}>{part}</p>
                  ) : (
                    <ul key={n} className="flex list-disc flex-col gap-2 pl-5">
                      {part.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  )
                )}
              </div>
            </section>
          ))}
          <p className="border-t border-[#D7E3E6] pt-6 leading-7">
            Please also read our{" "}
            <Link href={other.href} className={link}>
              {other.label}
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  </Layout>
);

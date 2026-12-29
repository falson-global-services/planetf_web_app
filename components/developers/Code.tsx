"use client";
import { copyText } from "@/components/calm/ui";
import { Check, Copy } from "lucide-react";
import React, { createContext, useContext, useEffect, useState } from "react";
import { BASE, Body, Example, SIGNATURE } from "./content";

const LANGUAGES = ["cURL", "PHP", "Node.js", "Python"] as const;
type Language = (typeof LANGUAGES)[number];

const Chosen = createContext<[Language, (l: Language) => void]>(["cURL", () => {}]);

/** One choice of language for the whole page */
export const LanguageChoice = ({ children }: { children: React.ReactNode }) => {
  const [language, setLanguage] = useState<Language>("cURL");
  return <Chosen.Provider value={[language, setLanguage]}>{children}</Chosen.Provider>;
};

const value = (v: string | number) => (typeof v === "number" ? String(v) : JSON.stringify(v));

const request = (language: Language, path: string, body: Body) => {
  const url = BASE + path;
  const lines = (before: string, between: string) => Object.entries(body).map(([k, v]) => `${before}${between.replace("k", k)}${value(v)}`).join(",\n");
  switch (language) {
    case "PHP":
      return `$ch = curl_init('${url}');
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 90,
    CURLOPT_HTTPHEADER => [
        'Authorization: ' . getenv('PLANETF_API_KEY'),
        'Content-Type: application/json',
    ],
    CURLOPT_POSTFIELDS => json_encode([
${lines("        ", "'k' => ").replace(/"/g, "'")},
    ]),
]);
$answer = json_decode(curl_exec($ch), true);`;
    case "Node.js":
      return `const res = await fetch("${url}", {
  method: "POST",
  headers: {
    Authorization: process.env.PLANETF_API_KEY,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
${lines("    ", "k: ")},
  }),
});
const answer = await res.json();`;
    case "Python":
      return `import os, requests

answer = requests.post(
    "${url}",
    headers={"Authorization": os.environ["PLANETF_API_KEY"]},
    json={
${lines("        ", '"k": ')},
    },
    timeout=90,
).json()`;
    default:
      return `curl -X POST ${url} \\
  -H "Authorization: $PLANETF_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
${lines("    ", '"k": ')}
  }'`;
  }
};

const RING = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pf-gold";

const CopyCode = ({ text }: { text: string }) => {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 2000);
    return () => clearTimeout(t);
  }, [done]);
  return (
    <button
      type="button"
      onClick={() => {
        copyText(text);
        setDone(true);
      }}
      className={`flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-medium text-[#C9DADF] transition-colors hover:text-white ${RING}`}
    >
      {done ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
      <span aria-live="polite" className="max-[380px]:sr-only">{done ? "Copied" : "Copy"}</span>
    </button>
  );
};

const Tabs = <T extends string>({ all, on, choose, label }: { all: readonly T[]; on: T; choose: (t: T) => void; label: string }) => (
  <div role="group" aria-label={label} className="flex min-w-0 overflow-x-auto [scrollbar-width:none]">
    {all.map((l) => (
      <button
        key={l}
        type="button"
        aria-pressed={l === on}
        onClick={() => choose(l)}
        className={`min-h-[44px] shrink-0 rounded-lg px-2 text-sm max-[340px]:px-1.5 sm:px-2.5 font-medium transition-colors ${RING} focus-visible:ring-inset ${l === on ? "text-pf-gold" : "text-[#A9C0C7] hover:text-white"}`}
      >
        {l}
      </button>
    ))}
  </div>
);

// Long lines slide sideways inside the box, so the box can be reached with the keyboard too
const Pre = ({ text, label }: { text: string; label: string }) => (
  <pre tabIndex={0} role="region" aria-label={label} className={`overflow-x-auto px-4 pb-5 pt-1 text-[13px] leading-[1.7] text-[#E3F0F2] sm:px-5 ${RING} focus-visible:ring-inset`}>
    <code className="font-mono">{text}</code>
  </pre>
);

const BOX = "min-w-0 overflow-hidden rounded-[20px] bg-[#08262F]";

export const ExampleCode = ({ example }: { example: Example }) => {
  const [language, setLanguage] = useContext(Chosen);
  const code = request(language, example.path, example.body);
  return (
    <figure className={BOX}>
      <figcaption className="flex items-center justify-between gap-4 px-4 pt-4 text-[15px] font-semibold text-white sm:px-5">
        {example.title}
        <code className="font-mono text-[13px] font-normal text-[#A9C0C7]">POST {example.path}</code>
      </figcaption>
      <div className="flex items-center justify-between gap-2 pl-1.5 pr-1 sm:pl-2.5">
        <Tabs all={LANGUAGES} on={language} choose={setLanguage} label="Programming language" />
        <CopyCode text={code} />
      </div>
      <Pre text={code} label={`${example.title}: request`} />
      <div className="border-t border-white/10 bg-white/[0.04] pt-3">
        <p className="px-4 pb-2 text-sm font-medium text-[#A9C0C7] sm:px-5">Answer</p>
        <Pre text={JSON.stringify(example.answer, null, 2)} label={`${example.title}: answer`} />
      </div>
    </figure>
  );
};

export const SignatureCode = () => {
  const names = Object.keys(SIGNATURE) as (keyof typeof SIGNATURE)[];
  const [on, setOn] = useState(names[0]);
  return (
    <figure className={BOX}>
      <figcaption className="px-4 pt-4 text-[15px] font-semibold text-white sm:px-5">Check the signature</figcaption>
      <div className="flex items-center justify-between gap-2 pl-1.5 pr-1 sm:pl-2.5">
        <Tabs all={names} on={on} choose={(n) => setOn(n)} label="Programming language" />
        <CopyCode text={SIGNATURE[on]} />
      </div>
      <Pre text={SIGNATURE[on]} label="Check the signature" />
    </figure>
  );
};

export const PlainCode = ({ title, text }: { title: string; text: string }) => (
  <figure className={BOX}>
    <figcaption className="flex items-center justify-between gap-2 pl-4 pr-1 pt-1.5 text-[15px] font-semibold text-white sm:pl-5">
      {title}
      <CopyCode text={text} />
    </figcaption>
    <Pre text={text} label={title} />
  </figure>
);

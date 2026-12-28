import { useId } from "react";

/** Flags made of plain stripes: across (h) or down (v). */
const STRIPES: Record<string, string> = {
  FR: "v #0055A4 #fff #EF4135", IT: "v #009246 #fff #CE2B37", BE: "v #111 #FDDA24 #EF3340", IE: "v #169B62 #fff #FF883E", RO: "v #002B7F #FCD116 #CE1126",
  CI: "v #FF8200 #fff #009A44", ML: "v #14B53A #FCD116 #CE1126", GN: "v #CE1126 #FCD116 #009460", NG: "v #008751 #fff #008751", TD: "v #002664 #FECB00 #C60C30",
  DE: "h #111 #D00 #FFCE00", NL: "h #AE1C28 #fff #21468B", AT: "h #ED2939 #fff #ED2939", HU: "h #CE2939 #fff #477050", BG: "h #fff #00966E #D62612",
  LU: "h #ED2939 #fff #00A1DE", EE: "h #0072CE #111 #fff", LT: "h #FDB913 #006A44 #C1272D", GA: "h #009E60 #FCD116 #3A75C4", SL: "h #1EB53A #fff #0072C6",
  PL: "h #fff #DC143C", UA: "h #005BBB #FFD500", ID: "h #CE1126 #fff", MC: "h #CE1126 #fff",
};
/** Nordic crosses: field, cross, and the thin cross inside it. */
const CROSSES: Record<string, string[]> = { SE: ["#006AA7", "#FECC00"], DK: ["#C8102E", "#fff"], FI: ["#fff", "#002F6C"], NO: ["#BA0C2F", "#fff", "#00205B"], IS: ["#02529C", "#fff", "#DC1E35"] };

const DRAWN: Record<string, React.ReactNode> = {
  GB: (
    <>
      <path fill="#012169" d="M0 0h30v20H0z" />
      <path d="M0 0l30 20M30 0L0 20" stroke="#fff" strokeWidth="4" />
      <path d="M0 0l30 20M30 0L0 20" stroke="#C8102E" strokeWidth="1.6" />
      <path d="M15 0v20M0 10h30" stroke="#fff" strokeWidth="6.6" />
      <path d="M15 0v20M0 10h30" stroke="#C8102E" strokeWidth="4" />
    </>
  ),
  US: (
    <>
      <path fill="#fff" d="M0 0h30v20H0z" />
      <path stroke="#B22234" strokeWidth="1.54" d={[0, 1, 2, 3, 4, 5, 6].map((i) => `M0 ${0.77 + i * 3.077}h30`).join("")} />
      <path fill="#3C3B6E" d="M0 0h14v10.77H0z" />
      <path stroke="#fff" strokeWidth="1.6" strokeLinecap="round" d={[2.5, 5.4, 8.3].map((y) => [2.5, 5.5, 8.5, 11.5].map((x) => `M${x} ${y}h0`).join("")).join("")} />
    </>
  ),
  AE: (
    <>
      <path fill="#fff" d="M0 0h30v20H0z" />
      <path fill="#00732F" d="M0 0h30v6.67H0z" />
      <path fill="#111" d="M0 13.33h30V20H0z" />
      <path fill="#E00" d="M0 0h8v20H0z" />
    </>
  ),
  GH: (
    <>
      <path fill="#FCD116" d="M0 0h30v20H0z" />
      <path fill="#CE1126" d="M0 0h30v6.67H0z" />
      <path fill="#006B3F" d="M0 13.33h30V20H0z" />
      <path fill="#111" d="M15 6.67l.79 2.43h2.55l-2.06 1.5.79 2.43L15 11.53l-2.07 1.5.79-2.43-2.06-1.5h2.55z" />
    </>
  ),
  ZA: (
    <>
      <path fill="#fff" d="M0 0h30v20H0z" />
      <path fill="#E03C31" d="M8 0h22v6.6H17z" />
      <path fill="#001489" d="M8 20h22v-6.6H17z" />
      <path fill="none" stroke="#fff" strokeWidth="7" d="M0 0l12 10L0 20M10 10h20" />
      <path fill="#FFB81C" d="M0 1l11 9L0 19z" />
      <path fill="#111" d="M0 3.6L8 10l-8 6.4z" />
      <path fill="none" stroke="#007749" strokeWidth="4" d="M2 0l11.5 10L2 20M12 10h18" />
    </>
  ),
  TR: (
    <>
      <path fill="#E30A17" d="M0 0h30v20H0z" />
      <circle cx="10.6" cy="10" r="5" fill="#fff" />
      <circle cx="11.9" cy="10" r="4" fill="#E30A17" />
      <path fill="#fff" d="M14.5 10l3.4-1.1-2.1 2.9V8.2l2.1 2.9z" />
    </>
  ),
  JP: (
    <>
      <path fill="#fff" d="M0 0h30v20H0z" />
      <circle cx="15" cy="10" r="6" fill="#BC002D" />
    </>
  ),
  CH: (
    <>
      <path fill="#DA291C" d="M0 0h30v20H0z" />
      <path stroke="#fff" strokeWidth="4" d="M15 4v12M9 10h12" />
    </>
  ),
};

const drawing = (code: string) => {
  if (DRAWN[code]) return DRAWN[code];
  if (CROSSES[code]) {
    const [field, cross, inner] = CROSSES[code];
    return (
      <>
        <path fill={field} d="M0 0h30v20H0z" />
        <path stroke={cross} strokeWidth={inner ? 5 : 4} d="M11 0v20M0 10h30" />
        {inner && <path stroke={inner} strokeWidth="2.5" d="M11 0v20M0 10h30" />}
      </>
    );
  }
  const [way, ...colours] = STRIPES[code]?.split(" ") ?? [];
  if (!way) return null;
  return colours.map((c, i) => {
    const [w, h] = [30 / colours.length, 20 / colours.length];
    return way === "v" ? <path key={i} fill={c} d={`M${i * w} 0h${w + 0.05}v20H${i * w}z`} /> : <path key={i} fill={c} d={`M0 ${i * h}h30v${h + 0.05}H0z`} />;
  });
};

/** The country's flag, or its two letters where we have not drawn the flag. */
export const Flag = ({ code, size = 24 }: { code?: string | null; size?: number }) => {
  const clip = useId();
  const drawn = code && drawing(code);
  const box = { width: size * 1.5, height: size };
  if (!drawn) {
    return (
      <span aria-hidden="true" style={box} className="grid shrink-0 place-items-center rounded-[5px] bg-pf-tint text-xs font-semibold text-primary">
        {code ?? "eSIM"}
      </span>
    );
  }
  return (
    <svg viewBox="0 0 30 20" {...box} className="shrink-0 rounded-[5px] ring-1 ring-black/10" aria-hidden="true">
      <clipPath id={clip}>
        <path d="M0 0h30v20H0z" />
      </clipPath>
      <g clipPath={`url(#${clip})`}>{drawn}</g>
    </svg>
  );
};

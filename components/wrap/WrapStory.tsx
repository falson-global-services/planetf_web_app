"use client";

import { billsFont } from "@/components/bills/font";
import type { Share, Wrap } from "@/hooks/queries/useWrap";
import clsx from "clsx";
import { Lock, Pause, Play, X } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { BANDS, crownedFace, FACE, CROWNED_BOX, GOLD, INK, MOONS, planet, steady } from "./planet";
import { bandsOf, readPicture, shareCard } from "./picture";
import css from "./wrap.module.css";

const SECONDS = 7;
const FINALE_SECONDS = 10;
const naira = (n: number) => `₦${Math.round(n).toLocaleString("en-NG")}`;
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clock = (h: number) => `${h % 12 || 12}${h < 12 ? "am" : "pm"}`;

/** Drawings made here from numbers only, see planet.ts */
const Drawing = ({ svg, className }: { svg: string; className?: string }) => <div className={className} dangerouslySetInnerHTML={{ __html: svg }} />;

const CountUp = ({ to }: { to: number }) => {
  const [n, setN] = useState(() => (still() ? to : 0));
  useEffect(() => {
    if (still()) return;
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / 900));
      setN(Math.round(to * (1 - (1 - p) ** 3)));
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [to]);
  return (
    <span className={clsx(css.big, to > 999 && css.long)}>
      <span aria-hidden="true">{n.toLocaleString("en-NG")}</span>
      <span className="sr-only">{to.toLocaleString("en-NG")}</span>
    </span>
  );
};

const starsOf = (n: number) => {
  const r = steady(11);
  let s = "";
  for (let i = 0; i < n; i++) s += `<circle class="pop" style="--i:${(i / Math.max(1, n / 24)) | 0}" cx="${(r() * 100).toFixed(1)}%" cy="${(3 + r() * 94).toFixed(1)}%" r="${i % 9 ? 2.2 : 3.6}" fill="${i % 9 ? "#A9C6CE" : GOLD}"/>`;
  return `<svg aria-hidden="true">${s}</svg>`;
};

const COLOURS = [
  [INK, "#fff", GOLD],
  ["#2F7C90", "#fff", "#fff"],
  ["#fff", "#10272F", "#10272F"],
  ["#164E63", "#fff", "#fff"],
];

/** Circles as big as their share, each put as close to the first one as it fits. */
const Networks = ({ list }: { list: Share[] }) => {
  const placed: { x: number; y: number; r: number }[] = [];
  list.forEach(({ share }, i) => {
    const r = Math.max(24, 126 * Math.sqrt(share / list[0].share));
    if (!i) return placed.push({ x: 0, y: 0, r });
    let best = { x: 0, y: 0, r, far: Infinity };
    for (const p of placed)
      for (let a = -90; a < 270; a += 6) {
        const x = p.x + Math.cos((a * Math.PI) / 180) * (p.r + r + 6);
        const y = p.y + Math.sin((a * Math.PI) / 180) * (p.r + r + 6);
        const far = Math.hypot(x - 30, y);
        if (far < best.far - 0.01 && placed.every((o) => Math.hypot(o.x - x, o.y - y) >= o.r + r + 5)) best = { x, y, r, far };
      }
    placed.push(best);
  });
  const left = Math.min(...placed.map((p) => p.x - p.r)) - 4;
  const top = Math.min(...placed.map((p) => p.y - p.r)) - 4;
  const box = [left, top, Math.max(...placed.map((p) => p.x + p.r)) - left + 4, Math.max(...placed.map((p) => p.y + p.r)) - top + 4];
  return (
    <div className={css.nets}>
      <svg viewBox={box.join(" ")} role="img" aria-label={list.map((n) => `${n.name} ${n.share}%`).join(", ")}>
        {placed.map(({ x, y, r }, i) => {
          const size = Math.min(44, Math.max(12, r * 0.36));
          return (
            <g key={list[i].name} className="pop" style={{ "--i": i * 4 } as React.CSSProperties} textAnchor="middle" fontWeight={600}>
              <circle cx={x} cy={y} r={r} fill={COLOURS[i % 4][0]} />
              <text x={x} y={y - size * 0.05} fontSize={size} fill={COLOURS[i % 4][1]}>{list[i].name}</text>
              <text x={x} y={y + size * 0.85} fontSize={size * 0.72} fill={COLOURS[i % 4][2]}>{list[i].share}%</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const CONFETTI = (() => {
  const r = steady(23);
  return Array.from({ length: 56 }, (_, i) => {
    const a = r() * 2 * Math.PI;
    const d = 90 + r() * 260;
    return { "--x": `${Math.round(Math.cos(a) * d)}px`, "--y": `${Math.round(Math.sin(a) * d * 0.8 + 120)}px`, "--r": `${Math.round(r() * 900 - 450)}deg`, "--d": `${(r() * 0.25).toFixed(2)}s`, background: BANDS[i % 4] } as React.CSSProperties;
  });
})();

type Slide = { look?: "light" | "gold"; kind?: "first" | "last" | "share"; copy: ReactNode; art?: ReactNode };

const slidesOf = (w: Wrap): Slide[] => {
  const bands = bandsOf(w);
  const main = w.services[0];
  const night = w.day.evening / 100;
  const list: (Slide | false)[] = [
    {
      kind: "first",
      copy: (<><h2>{w.name}, your year on PlanetF made a planet</h2><p>Everything on it comes from what you did in {w.year}. Tap to build it.</p></>),
      art: <Drawing className={css.planet} svg={planet({})} />,
    },
    {
      copy: (<><CountUp to={w.orders} /><h2>orders in {w.year}</h2><p>{w.orders <= 400 && "One star for each. "}{w.first && `Your first was on ${w.first.day}: ${w.first.what}.`}</p></>),
      art: <Drawing className={css.stars} svg={starsOf(Math.min(w.orders, 400))} />,
    },
    {
      look: "light",
      copy: (
        <>
          <h2>{w.services.length === 1 ? `Your planet is all ${lower(main.name)}` : main.share > 50 ? `${main.name} took up most of your planet` : `${main.name} came first on your planet`}</h2>
          <ul className={css.legend}>{w.services.map((s, i) => (<li key={s.name}><i style={{ background: BANDS[i] }} />{s.name}<b>{s.share}%</b></li>))}</ul>
        </>
      ),
      art: <Drawing className={css.planet} svg={planet({ bands })} />,
    },
    w.networks.length > 0 && {
      look: "gold",
      copy: (<><h2>{w.networks[0].name} carried you through the year</h2><p>{w.networks.length === 1 ? `Every airtime and data order you made was ${w.networks[0].name}.` : `${w.networks[0].share}% of your airtime and data orders were ${w.networks[0].name}.`}</p></>),
      art: <Networks list={w.networks} />,
    },
    {
      copy: (<><h2>{w.busiest.month} was your busiest month</h2><p>{w.busiest.orders.toLocaleString("en-NG")} {w.busiest.orders === 1 ? "order" : "orders"}. Your ring has twelve months, and the bigger the bead, the more you bought.</p></>),
      art: <Drawing className={css.planet} svg={planet({ bands, months: w.months })} />,
    },
    {
      copy: (
        <>
          <h2>{night >= 0.5 ? "Your planet wakes up at night" : "Your planet lives in the sun"}</h2>
          <p>{night >= 0.5 ? `${w.day.evening}% of your orders came after 6pm.` : `${100 - w.day.evening}% of your orders came before 6pm.`} {clock(w.day.hour)} is your hour, and {w.day.weekday} is your day.</p>
        </>
      ),
      art: <Drawing className={css.planet} svg={planet({ bands, night, moons: MOONS })} />,
    },
    w.helped > 0 && {
      look: "light",
      copy: (<><CountUp to={w.helped} /><h2>{w.helped === 1 ? "number" : "numbers"} stayed connected because of you</h2><p>{w.helped <= 60 ? "Each light is a line you topped up." : "The lights are the lines you topped up."} We never show whose.</p></>),
      art: <Drawing className={css.planet} svg={planet({ bands, lights: w.helped })} />,
    },
    {
      look: "light",
      copy: (<><span className={css.private}><Lock size={16} aria-hidden="true" />Only you see this page</span><h2>Your money in {w.year}</h2></>),
      art: (
        <ul className={css.money}>
          <li>Spent<b>{naira(w.money.spent)}</b></li>
          {w.money.commission >= 1 && <li>Earned in commission<b>{naira(w.money.commission)}</b></li>}
          {w.money.referrals >= 1 && <li>Earned from referrals<b>{naira(w.money.referrals)}</b></li>}
        </ul>
      ),
    },
    { kind: "last", copy: (<><p className={css.before}>{w.name}, in {w.year} you were</p><h2 className={css.who}>{w.persona.name}</h2><p>{w.persona.says}</p></>) },
    { look: "gold", kind: "share", copy: (<><h2>Show off your crown</h2><p>The picture has no phone numbers and no amounts.</p></>) },
  ];
  return list.filter((s): s is Slide => !!s);
};
const lower = (name: string) => (["TV", "eSIM", "E-pins"].includes(name) ? name : name.toLowerCase());

type Props = { wrap: Wrap; onStep?: (step: "opened" | "finished" | "shared") => void; onClose: () => void };

/** A customer's year, one full page at a time. Tap right or left, hold to wait, or use the arrow keys. */
export const WrapStory = ({ wrap, onStep, onClose }: Props) => {
  const slides = useMemo(() => slidesOf(wrap), [wrap]);
  const [at, setAt] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [face, setFace] = useState(wrap.picture ?? null);
  const [showFace, setShowFace] = useState(true);
  const [card, setCard] = useState<{ file: File; url: string } | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const left = useRef(0);
  const pressed = useRef(0);
  const step = useRef(onStep);
  step.current = onStep;

  const slide = slides[at];
  const end = at === slides.length - 1;
  const seconds = slide.kind === "last" ? FINALE_SECONDS : SECONDS;
  const go = useCallback((by: number) => setAt((n) => Math.max(0, Math.min(slides.length - 1, n + by))), [slides.length]);

  useEffect(() => {
    step.current?.("opened");
    stage.current?.focus();
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
    };
  }, []);
  useEffect(() => {
    if (end) step.current?.("finished");
  }, [end]);

  const press = () => {
    pressed.current = Date.now();
    setHeld(true);
  };
  /** A long press only waits; it does not turn the page. */
  const tap = (by: number) => (e: React.MouseEvent) => (e.detail === 0 || Date.now() - pressed.current < 400) && go(by);

  // Move on by itself, and carry on from where it stopped after a hold
  useEffect(() => {
    left.current = seconds * 1000;
  }, [at, seconds]);
  useEffect(() => {
    if (end || paused || held || still()) return;
    const started = Date.now();
    const timer = setTimeout(() => go(1), left.current);
    return () => {
      clearTimeout(timer);
      left.current -= Date.now() - started;
    };
  }, [at, end, paused, held, go]);
  useEffect(() => {
    const away = () => setHeld(document.hidden);
    const release = () => setHeld(false);
    document.addEventListener("visibilitychange", away);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => {
      document.removeEventListener("visibilitychange", away);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, []);

  // The very picture they will share, made before they press, because phones only open the share menu right after a tap
  const onCard = showFace ? face : null;
  useEffect(() => {
    if (slide.kind !== "share") return;
    let gone = false;
    let url = "";
    setCard(null);
    shareCard(wrap, onCard)
      .then((blob) => {
        if (gone) return;
        url = URL.createObjectURL(blob);
        setCard({ url, file: new File([blob], `planetf-wrap-${wrap.year}.jpg`, { type: "image/jpeg" }) });
      })
      .catch(() => !gone && toast.error("We could not make your picture. Please try again."));
    return () => {
      gone = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [slide.kind, wrap, onCard]);

  const save = () => {
    if (!card) return;
    const link = document.createElement("a");
    link.href = card.url;
    link.download = card.file.name;
    link.click();
    step.current?.("shared");
  };
  const share = async () => {
    if (!card) return;
    if (!navigator.canShare?.({ files: [card.file] })) {
      save();
      toast.success("Your picture is saved. You can post it anywhere.");
      return;
    }
    try {
      await navigator.share({ files: [card.file], text: `I was ${wrap.persona.name} on PlanetF in ${wrap.year}. www.planetf.ng` });
      step.current?.("shared");
    } catch (error) {
      if ((error as Error).name !== "AbortError") save(); // closing the share menu is fine
    }
  };
  const choose = async (file?: File) => {
    if (!file) return;
    try {
      setFace(await readPicture(file));
      setShowFace(true);
    } catch {
      toast.error("That picture could not be opened. Choose a JPG or PNG.");
    }
  };

  const keys = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
    else if (e.key === "Escape") onClose();
    else if (e.key === "Tab") {
      const all = Array.from(stage.current!.querySelectorAll<HTMLElement>("button:not(:disabled),input:not([hidden])")).filter((x) => x.offsetParent !== null);
      const [first, last] = [all[0], all[all.length - 1]];
      const here = document.activeElement;
      if (!stage.current!.contains(here) || (e.shiftKey ? here === first || here === stage.current : here === last)) {
        e.preventDefault();
        (e.shiftKey ? last : first)?.focus();
      }
    }
  };

  // On the page itself: a button that goes away with its slide would take the keys with it
  const onKeys = useRef(keys);
  onKeys.current = keys;
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onKeys.current(e);
    document.addEventListener("keydown", listen);
    return () => document.removeEventListener("keydown", listen);
  }, []);

  const crowned = useMemo(() => {
    const options = { bands: bandsOf(wrap), months: wrap.months, moons: MOONS };
    if (!face) return <Drawing className={css.planet} svg={planet({ ...options, lights: wrap.helped, crown: true })} />;
    const { back, front } = crownedFace(options);
    return (
      <div className={css.planet}>
        <Drawing className={css.face} svg={back} />
        <svg viewBox={CROWNED_BOX.join(" ")} role="img" aria-label="Your picture, wearing a crown">
          <defs><clipPath id="wrap-face"><circle cx={FACE.x} cy={FACE.y} r={FACE.r + 1} /></clipPath></defs>
          <image href={face} x={FACE.x - FACE.r - 1} y={FACE.y - FACE.r - 1} width={2 * FACE.r + 2} height={2 * FACE.r + 2} clipPath="url(#wrap-face)" preserveAspectRatio="xMidYMid slice" />
        </svg>
        <Drawing className={css.face} svg={front} />
      </div>
    );
  }, [wrap, face]);

  // Under the drawing on a phone, beside it on a computer: the page shows one of the two
  const pictureButton = (
    <>
      <div className={css.go}>
        <button type="button" className={face ? css.change : css.add} onClick={() => { setPaused(true); input.current?.click(); }}>
          {face ? "Change picture" : "Put my picture under the crown"}
        </button>
      </div>
      <p className={css.note}>A picture you choose here stays on your device.</p>
    </>
  );
  const shareButtons = (
    <>
      {face && (
        <label className={css.tick}>
          <input type="checkbox" checked={showFace} onChange={(e) => setShowFace(e.target.checked)} />
          My picture on it
        </label>
      )}
      <div className={css.go}>
        <button type="button" onClick={share} disabled={!card}>Share</button>
        <button type="button" className={css.second} onClick={save} disabled={!card}>Save picture</button>
      </div>
    </>
  );
  const extra = slide.kind === "last" ? pictureButton : slide.kind === "share" ? shareButtons : null;

  return createPortal(
    <div
      ref={stage}
      role="dialog"
      aria-modal="true"
      aria-label={`Your PlanetF Wrap ${wrap.year}`}
      tabIndex={-1}
      onContextMenu={(e) => e.preventDefault()}
      className={clsx(css.stage, billsFont.className, (held || paused) && css.held)}
      style={{ "--bar": slide.look ? "#10272F" : "#fff", "--for": `${seconds}s` } as React.CSSProperties}
    >
      {/* A new picture plays the crowning again */}
      <section key={`${at}${slide.kind === "last" ? face?.length ?? 0 : ""}`} aria-live="polite" className={clsx(css.slide, slide.look && css[slide.look], slide.kind && css[slide.kind])}>
        <div className={css.copy}>{slide.copy}{extra}</div>
        <div className={css.split}>
          <div className={css.art}>
            {slide.kind === "last" ? crowned : slide.kind === "share" ? (
              // eslint-disable-next-line @next/next/no-img-element -- made on this phone a moment ago
              card ? <img src={card.url} alt={`${wrap.persona.name}, ${wrap.year}`} className={css.card} draggable={false} /> : <span className={css.making}>Making your picture</span>
            ) : slide.art}
          </div>
          {extra}
        </div>
        {slide.kind === "last" && <div className={css.confetti} aria-hidden="true">{CONFETTI.map((style, i) => <i key={i} style={style} />)}</div>}
      </section>

      <div className={css.bars} aria-hidden="true">{slides.map((_, i) => <i key={`${i}${i === at}`} className={i < at ? css.done : i === at ? css.now : undefined} />)}</div>
      <div className={css.top}>
        <span>PlanetF Wrap {wrap.year}</span>
        {!end && <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? "Play" : "Pause"}>{paused ? <Play size={19} aria-hidden="true" /> : <Pause size={19} aria-hidden="true" />}</button>}
        <button type="button" onClick={onClose} aria-label="Close"><X size={22} aria-hidden="true" /></button>
      </div>
      <button type="button" className={css.tap} aria-label="Back" onPointerDown={press} onClick={tap(-1)} />
      {!end && <button type="button" className={clsx(css.tap, css.next)} aria-label="Next" onPointerDown={press} onClick={tap(1)} />}
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ""; }} />
    </div>,
    document.body
  );
};

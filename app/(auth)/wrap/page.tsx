"use client";

import { billsFont } from "@/components/bills/font";
import { sampleWrap } from "@/components/wrap/sample";
import { WrapStory } from "@/components/wrap/WrapStory";
import type { Wrap } from "@/hooks/queries/useWrap";
import { BASE_URL } from "@/utils/baseUrl";
import axios from "axios";
import { useEffect, useRef, useState } from "react";

/**
 * The same Wrap, opened from the mobile app: /wrap#k=KEY. The key works for 30 minutes and opens this one Wrap only. It
 * sits after the #, so it is never sent to a server as part of the address. /wrap#sample shows a made-up customer.
 */
const AppWrapPage = () => {
  const [wrap, setWrap] = useState<Wrap | null>(null);
  const [say, setSay] = useState("Building your planet...");
  const [round, setRound] = useState(0);
  const key = useRef<string | null>(null);

  useEffect(() => {
    if (window.location.hash === "#sample") return setWrap(sampleWrap());
    key.current ??= window.location.hash.match(/^#k=([A-Za-z0-9]{48})$/)?.[1] ?? null;
    window.history.replaceState(null, "", "/wrap");
    if (!key.current) return setSay("Open your Wrap from the PlanetF app or from your home page on www.planetf.ng.");
    axios
      .post(`${BASE_URL}/year-wrap/open`, { key: key.current }, { timeout: 30000 })
      .then(({ data }) => (data?.success === 1 && data.data ? setWrap(data.data) : setSay(data?.message && data.success !== 1 ? data.message : "There is no Wrap to show right now.")))
      .catch(() => setSay("We could not load your Wrap. Check your internet, then open it from the app again."));
  }, []);

  const step = (name: string) => void (key.current && axios.post(`${BASE_URL}/year-wrap/open`, { key: key.current, step: name }).catch(() => {}));
  const closed = round < 0;
  if (wrap && !closed) return <WrapStory key={round} wrap={wrap} onStep={step} onClose={() => setRound(-1)} />;
  return (
    <main className={`${billsFont.className} grid min-h-dvh place-items-center bg-[#0B2733] px-6 text-center text-white`}>
      <div className="max-w-sm">
        <p role="status" className="text-lg">{closed ? "That was your year. You can go back to the app now." : say}</p>
        {closed && <button type="button" onClick={() => setRound(1)} className="mt-6 min-h-[48px] rounded-xl bg-[#F9D206] px-6 font-semibold text-pf-ink">Watch it again</button>}
      </div>
    </main>
  );
};

export default AppWrapPage;

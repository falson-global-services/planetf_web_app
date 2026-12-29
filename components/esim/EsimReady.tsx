"use client";

import { BigCode, Button, buttonClass, Note, Segments, Skeleton } from "@/components/calm/ui";
import { Sheet } from "@/components/services/ServiceDialog";
import { useEsim } from "@/hooks/queries/useEsims";
import { placeOf, planLine, whenToInstall } from "@/utils/esims";
import { errorText } from "@/utils/refills";
import { Clock, Copy, Download, ShieldCheck, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Covers } from "./Covers";
import { Flag } from "./Flag";
import { SimStatus } from "./SimStatus";

export const Steps = ({ items }: { items: string[] }) => (
  <ol className="flex flex-col gap-2.5 text-sm">
    {items.map((text, i) => (
      <li key={text} className="flex gap-3">
        <span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-pf-tint text-[13px] font-semibold text-primary">
          {i + 1}
        </span>
        <span className="min-w-0 pt-px">{text}</span>
      </li>
    ))}
  </ol>
);

/** Paid, but the eSIM is not here yet. */
export const EsimWait = ({ place, onClose }: { place?: string; onClose?: () => void }) => (
  <Sheet
    title="Getting your eSIM ready"
    footer={
      onClose ? (
        <Button className="w-full" onClick={onClose}>
          Done
        </Button>
      ) : (
        <div className="grid grid-cols-2 gap-2.5">
          <Link href="/user" className={buttonClass("line")}>
            Back to home
          </Link>
          <Link href="/user/esims" className={buttonClass()}>
            My eSIMs
          </Link>
        </div>
      )
    }
  >
    <div role="status" className="flex flex-col items-center gap-2 pt-2 text-center">
      <span aria-hidden="true" className="grid h-16 w-16 place-items-center rounded-full bg-[#FFF4D6] text-pf-wait">
        <Clock size={30} strokeWidth={2} />
      </span>
      <p className="mt-2 text-xl font-semibold leading-7">Your payment went through</p>
      <p className="max-w-[38ch] text-sm text-pf-muted">We are preparing your {place ? `${place} eSIM` : "eSIM"}. You can close this page. We will notify you when it is ready.</p>
    </div>
    <Note icon={TriangleAlert} tone="wait">
      Please don&apos;t pay again. This order is already in your history.
    </Note>
    <Link href="/user/help" className="inline-flex min-h-[44px] items-center self-center rounded-lg px-2 text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
      Taking too long? Get help
    </Link>
  </Sheet>
);

/** How to install one eSIM. Waits by itself while the order is still being prepared. */
export const EsimReady = ({ id, onClose }: { id: number; onClose?: () => void }) => {
  const { data: esim, isError, error, refetch } = useEsim(id);
  const [phone, setPhone] = useState<"iphone" | "android">("iphone");
  const [onIphone, setOnIphone] = useState(false);
  const [showCode, setShowCode] = useState(false);

  useEffect(() => {
    setOnIphone(/iPhone/.test(navigator.userAgent));
    if (/Android/.test(navigator.userAgent)) setPhone("android");
  }, []);

  const done = onClose ? (
    <Button className="w-full" onClick={onClose}>
      Done
    </Button>
  ) : (
    <Link href="/user/esims" className={buttonClass("primary") + " w-full"}>
      Done
    </Link>
  );

  if (!esim) {
    return (
      <Sheet title="Your eSIM" footer={done}>
        {isError ? (
          <div role="alert" className="text-pf-muted">
            <p>{errorText(error)}</p>
            <button type="button" onClick={() => refetch()} className="min-h-[44px] font-semibold text-primary underline underline-offset-4">
              Try again
            </button>
          </div>
        ) : (
          <>
            <Skeleton className="h-12" />
            <Skeleton className="h-64" />
          </>
        )}
      </Sheet>
    );
  }
  const place = placeOf(esim);
  if (esim.status === "preparing") return <EsimWait place={esim.country ? place : undefined} onClose={onClose} />;

  return (
    <Sheet title={esim.install ? "Your eSIM is ready" : "Your eSIM"} footer={done}>
      <div className="flex items-center gap-3">
        <Flag code={esim.country} size={26} />
        <span className="min-w-0 flex-1">
          <span className="block break-words font-semibold">{place}</span>
          <span className="block text-[13px] leading-[19px] text-pf-muted">{planLine(esim)}</span>
        </span>
        <SimStatus esim={esim} />
      </div>
      {esim.number && (
        <div>
          <BigCode label="Your number" value={esim.number} />
          <p className="mt-2 text-[13px] leading-[19px] text-pf-muted">It works after you install the eSIM. You lose it when the plan ends, unless you add a plan before then.</p>
        </div>
      )}
      {!esim.install ? (
        <Note>This eSIM can no longer be installed.</Note>
      ) : (
        <>
          <Segments<"iphone" | "android">
            label="Your phone"
            options={[
              { value: "iphone", label: "iPhone" },
              { value: "android", label: "Android" },
            ]}
            value={phone}
            onChange={setPhone}
          />
          {phone === "iphone" && onIphone && (
            <a href={esim.install.apple} target="_blank" rel="noopener noreferrer" className={buttonClass()}>
              <Download size={19} aria-hidden="true" />
              Install on this iPhone
            </a>
          )}
          {phone === "iphone" && onIphone && <p className="-mt-2 text-center text-[13px] leading-[19px] text-pf-muted">Nothing happens? Your iPhone may be older than iOS 17.4. Use the code below instead.</p>}
          <div className="flex flex-col items-center gap-3 rounded-[14px] border border-pf-line px-4 pb-3 pt-5">
            <span className="max-w-[36ch] text-center text-sm text-pf-muted">
              {phone === "android" ? "On the phone, open Settings, then SIMs, then Add eSIM. Scan this code" : onIphone ? "Installing on another iPhone? Scan this with its camera" : "Scan this with the iPhone's camera"}
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={esim.install.qr} alt="QR code for this eSIM" width={180} height={180} className="h-[180px] w-[180px]" />
            {showCode ? (
              <div className="w-full pb-2">
                <BigCode label="Activation code" value={esim.install.code} />
                <p className="mt-2 text-[13px] leading-[19px] text-pf-muted">In your phone&apos;s Add eSIM page, choose to enter the code yourself, then paste it.</p>
              </div>
            ) : (
              <Button look="plain" size="sm" onClick={() => setShowCode(true)}>
                <Copy size={17} aria-hidden="true" />
                Use the code instead
              </Button>
            )}
          </div>
          <div>
            <h3 className="mb-2.5 font-semibold">Before you travel</h3>
            <Steps items={[whenToInstall(esim.starts), "When you land, choose this eSIM for mobile data.", "Turn on data roaming for this eSIM only. Calls and SMS on your Nigerian SIM can still cost money abroad."]} />
          </div>
          <Covers codes={esim.covers} />
          <Note icon={ShieldCheck}>Keep this code to yourself. Anyone who installs it can use your data.</Note>
        </>
      )}
    </Sheet>
  );
};

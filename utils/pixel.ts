/** Meta Pixel: tells Meta which ads bring sign-ups and gift senders. Off until NEXT_PUBLIC_META_PIXEL_ID is set. */
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;

// The only pages Meta hears about. Never add one that shows a customer's details.
const PAGES = ["/", "/onboarding", "/send-gift", "/login", "/register", "/user/gift-vouchers"];
// The only address details that may be sent. Others can hold an email, a username or a code.
const SAFE_PARAM = /^(fbclid|utm_[a-z]+)$/;

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  push: unknown;
  loaded: boolean;
  version: string;
  disablePushState?: boolean;
};
declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

const safeParams = (url: URL) => Array.from(url.searchParams.keys()).every((key) => SAFE_PARAM.test(key));

/** Meta reads the page's address and the one before it, so both must be free of personal details. */
export const canTrack = (href: string, referrer: string): boolean => {
  try {
    const page = new URL(href);
    if (!PAGES.includes(page.pathname) || !safeParams(page)) return false;
    if (!referrer) return true;
    const from = new URL(referrer);
    return from.origin !== page.origin || safeParams(from);
  } catch {
    return false;
  }
};

const load = (): Fbq => {
  if (window.fbq) return window.fbq;
  const fbq = ((...args: unknown[]) => {
    fbq.callMethod ? fbq.callMethod(...args) : fbq.queue.push(args);
  }) as Fbq;
  fbq.queue = [];
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.disablePushState = true; // we report each page ourselves, so private pages are never sent
  window.fbq = window._fbq = fbq;

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);

  fbq("set", "autoConfig", false, PIXEL_ID); // no automatic reading of buttons and forms
  fbq("init", PIXEL_ID);
  return fbq;
};

/** Never pass customer details here. */
export const track = (event: "PageView" | "CompleteRegistration" | "InitiateCheckout") => {
  if (!PIXEL_ID || !canTrack(window.location.href, document.referrer)) return;
  load()("track", event);
};

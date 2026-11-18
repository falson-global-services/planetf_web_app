import { createRoot } from "react-dom/client";
import { PinModal } from "@/components/modals/PinModal";

let dismissActive: (() => void) | null = null;

/**
 * Asks the user for their transaction PIN in a modal and resolves with it, or
 * with `null` if they cancel. Same contract as before, so existing callers
 * (`const pin = await promptForPin(); if (!pin) return;`) need no changes.
 *
 * It mounts its own React root, so it can be called from any event handler
 * without a provider or a piece of state in the calling page.
 */
export const promptForPin = (): Promise<string | null> =>
  new Promise((resolve) => {
    if (typeof document === "undefined") return resolve(null);

    dismissActive?.(); // never stack two PIN prompts

    const host = document.createElement("div");
    document.body.appendChild(host);
    const root = createRoot(host);

    let settled = false;
    const finish = (pin: string | null) => {
      if (settled) return;
      settled = true;
      dismissActive = null;
      resolve(pin);
      // unmount after the current event handler has finished
      setTimeout(() => {
        root.unmount();
        host.remove();
      }, 0);
    };
    dismissActive = () => finish(null);

    root.render(<PinModal isOpen onClose={() => finish(null)} onSubmit={finish} />);
  });

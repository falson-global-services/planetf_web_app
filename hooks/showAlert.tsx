import { createRoot } from "react-dom/client";
import { AlertModal, AlertIcon, DismissReason } from "@/components/modals/AlertModal";

export type AlertOptions = {
  icon?: AlertIcon | "question";
  title: string;
  /** plain text (safe for server messages) */
  text?: string;
  /** only `<br>` line breaks are honoured; every other tag is stripped */
  html?: string;
  confirmButtonText?: string;
  cancelButtonText?: string;
  showCancelButton?: boolean;
  allowOutsideClick?: boolean;
};

export type AlertResult = {
  isConfirmed: boolean;
  isDismissed: boolean;
  /** why it closed without confirming, like `Swal.DismissReason` */
  dismiss?: DismissReason;
};

let dismissActive: (() => void) | null = null;

/** `<br>` becomes a line break, anything else that looks like a tag is dropped. */
const htmlToNodes = (html: string): React.ReactNode =>
  html
    .split(/<\/?\s*br\s*\/?>/i)
    .map((part) => part.replace(/<[^>]*>/g, "").trim())
    .reduce<React.ReactNode[]>((nodes, part, i) => {
      if (!part) return nodes;
      if (nodes.length) nodes.push(<br key={`br-${i}`} />);
      nodes.push(<span key={i}>{part}</span>);
      return nodes;
    }, []);

/**
 * Drop-in replacement for the `Swal.fire({ icon, title, text, ... })` calls:
 * same options, and it resolves with `{ isConfirmed, isDismissed }` so existing
 * `.then((result) => result.isConfirmed ...)` code keeps working.
 *
 * Mounts its own React root like `promptForPin`, so it can be called from any
 * handler, and a new alert replaces one that is still open.
 */
export const showAlert = (options: AlertOptions): Promise<AlertResult> =>
  new Promise((resolve) => {
    if (typeof document === "undefined") return resolve({ isConfirmed: false, isDismissed: true });

    dismissActive?.();

    const host = document.createElement("div");
    document.body.appendChild(host);
    const root = createRoot(host);

    let settled = false;
    const finish = (isConfirmed: boolean, dismiss?: DismissReason) => {
      if (settled) return;
      settled = true;
      dismissActive = null;
      resolve({ isConfirmed, isDismissed: !isConfirmed, dismiss: isConfirmed ? undefined : dismiss });
      setTimeout(() => {
        root.unmount();
        host.remove();
      }, 0);
    };
    dismissActive = () => finish(false, "backdrop");

    // API payloads are not always strings; never hand an object to React as a child
    const text =
      options.text == null ? undefined : typeof options.text === "string" ? options.text : String(options.text);
    const icon: AlertIcon = !options.icon || options.icon === "question" ? "info" : options.icon;
    const confirmDefault = options.showCancelButton ? "Continue" : "Okay";

    root.render(
      <AlertModal
        isOpen
        icon={icon}
        title={options.title}
        message={text ?? (options.html ? htmlToNodes(options.html) : undefined)}
        confirmLabel={options.confirmButtonText ?? confirmDefault}
        cancelLabel={options.showCancelButton ? (options.cancelButtonText ?? "Cancel") : undefined}
        closeOnOverlayClick={options.allowOutsideClick ?? !options.showCancelButton}
        onConfirm={() => finish(true)}
        onDismiss={(reason) => finish(false, reason)}
      />,
    );
  });

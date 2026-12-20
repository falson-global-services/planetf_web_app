import { copyText } from "@/components/calm/ui";

/** Opens the phone's own share menu, or copies the text where there is none. */
export const shareText = async (text: string, url?: string) => {
  if (!navigator.share) return copyText(url ? `${text} ${url}` : text, "Copied. Paste it to your friend.");
  try {
    await navigator.share({ text, url });
  } catch (error) {
    // Closing the share menu is not a problem to report
    if ((error as Error).name !== "AbortError") copyText(url ? `${text} ${url}` : text, "Copied. Paste it to your friend.");
  }
};

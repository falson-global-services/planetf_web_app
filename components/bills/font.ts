import { Poppins } from "next/font/google";

/**
 * Poppins is the brand font, but the dashboard shell only loads one weight, so
 * weight contrast is lost. Bill-payment pages load the weights they need here.
 */
export const billsFont = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

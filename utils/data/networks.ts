import type { StaticImageData } from "next/image";
import mtnImage from "@/images/mtn.png";
import gloImage from "@/images/glo.png";
import airtelImage from "@/images/airtel.png";
import mobileImage from "@/images/9mobile.png";

/**
 * Networks that sell data. The API uses these exact names in the
 * `GET /data/{network}` route, so don't rename them.
 * Order matters: it is the order they are displayed in.
 */
export const DATA_NETWORKS = [
  { name: "MTN", image: mtnImage },
  { name: "GLO", image: gloImage },
  { name: "AIRTEL", image: airtelImage },
  { name: "9MOBILE", image: mobileImage },
] as const;

export const getNetworkImage = (
  network: string | undefined,
): StaticImageData | null =>
  DATA_NETWORKS.find((n) => n.name === network)?.image ?? null;

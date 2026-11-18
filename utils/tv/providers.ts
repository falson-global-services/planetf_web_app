import type { StaticImageData } from "next/image";
import gotvImage from "@/images/gotv.png";
import dstvImage from "@/images/dstv.png";
import starImage from "@/images/startimes.png";
import showmaxImage from "@/images/Showax.png";

/**
 * Cable providers. The API uses these exact names in `GET /tv/{name}` and in the
 * `provider` field of `POST /validate`, so don't change the casing.
 */
export const TV_PROVIDERS: { name: string; label: string; image: StaticImageData }[] = [
  { name: "GOTV", label: "GOtv", image: gotvImage },
  { name: "DSTV", label: "DStv", image: dstvImage },
  { name: "startimes", label: "StarTimes", image: starImage },
  { name: "showmax", label: "Showmax", image: showmaxImage },
];

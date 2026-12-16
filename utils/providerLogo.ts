import type { StaticImageData } from "next/image";
import aba from "@/images/discos/aba.png";
import aedc from "@/images/discos/aedc.png";
import ekedc from "@/images/discos/ekedc.png";
import ibedc from "@/images/discos/ibedc.png";
import ikedc from "@/images/discos/ikedc.png";
import jed from "@/images/discos/jed.png";
import kaedco from "@/images/discos/kaedco.png";
import kedco from "@/images/discos/kedco.png";
import phed from "@/images/discos/phed.png";
import yedc from "@/images/discos/yedc.png";
import { DATA_NETWORKS } from "@/utils/data/networks";
import { TV_PROVIDERS } from "@/utils/tv/providers";

// The words the backend uses for each company. Electricity names follow its Discos.php.
const LOGOS: [string[], StaticImageData][] = [
  ...DATA_NETWORKS.map((n): [string[], StaticImageData] => [[n.name.toLowerCase()], n.image]),
  ...TV_PROVIDERS.map((p): [string[], StaticImageData] => [[p.name.toLowerCase()], p.image]),
  [["ikedc", "ikeja", "ie"], ikedc],
  [["ekedc", "eko", "ekedp"], ekedc],
  [["ibedc", "ibadan"], ibedc],
  [["aedc", "abuja"], aedc],
  [["phed", "phedc", "portharcourt", "harcourt"], phed],
  [["kedco", "kano"], kedco],
  [["kaedco", "kaduna", "kaedc"], kaedco],
  [["jed", "jos", "jedc", "jedplc"], jed],
  [["yedc", "yola"], yedc],
  [["aba", "abapower", "aple"], aba],
];

/**
 * The company's logo from a transaction name such as "MTN DATA", "GOTV" or "IKEDC"; null when there is none.
 * Whole words only: "ibedc" contains "bedc", and "kaedco" contains "aedc".
 */
export const providerLogo = (name = ""): StaticImageData | null => {
  const words = name.toLowerCase().split(/[^a-z0-9]+/);
  return LOGOS.find(([known]) => known.some((k) => words.includes(k)))?.[1] ?? null;
};

import { StaticImageData } from "next/image";
import mtnImage from "@/images/mtn.png";
import gloImage from "@/images/glo.png";
import airtelImage from "@/images/airtel.png";
import mobileImage from "@/images/9mobile.png";

interface ProviderImages {
  mtn: StaticImageData;
  glo: StaticImageData;
  airtel: StaticImageData;
  "9mobile": StaticImageData;
  [key: string]: StaticImageData;
}

export const providerImages: ProviderImages = {
  mtn: mtnImage,
  glo: gloImage,
  airtel: airtelImage,
  "9mobile": mobileImage,
};

export const amountData = [
  {
    id: 1,
    label: "100",
    amount: "100",
  },
  {
    id: 2,
    label: "200",
    amount: "200",
  },
  {
    id: 3,
    label: "500",
    amount: "500",
  },
  {
    id: 4,
    label: "1000",
    amount: "1000",
  },
];

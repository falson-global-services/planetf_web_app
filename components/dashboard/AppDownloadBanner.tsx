"use client";

import { Card } from "@/components/calm/ui";
import google from "@/images/google.svg";
import { PLAY_STORE_URL } from "@/utils/constants";
import Image from "next/image";

/** Add the App Store badge here (images/appstore.svg) once there is a link to the iPhone app. */
export const StoreBadges = () => (
  <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className="inline-block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
    <Image src={google} alt="Get it on Google Play" className="-ml-1.5 h-12 w-auto" />
  </a>
);

const AppDownloadBanner = () => (
  <Card>
    <h2 className="mb-2 font-semibold">Get the PlanetF app</h2>
    <StoreBadges />
  </Card>
);

export default AppDownloadBanner;

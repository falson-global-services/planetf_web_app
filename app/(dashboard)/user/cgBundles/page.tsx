import { CgBundle } from "@/components/CgBundle";
import { Suspense } from "react";

export default function CgBundles() {
  return (
    <Suspense>
      <CgBundle />
    </Suspense>
  );
}

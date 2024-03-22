import { CgBundle } from "@/components/CgBundle";
import React, { Suspense } from "react";

type Props = {};

const SearchBarFallback = () => {
  return <>placeholder</>;
};

const CgBundles = (props: Props) => {
  return (
    <div>
      <Suspense fallback={<SearchBarFallback />}>
        <CgBundle />
      </Suspense>
    </div>
  );
};

export default CgBundles;

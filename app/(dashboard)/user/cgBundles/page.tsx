import { CgBundle } from "@/components/CgBundle";
import { DataTabs } from "@/components/data/DataTabs";
import React, { Suspense } from "react";
type Props = {};

const SearchBarFallback = () => {
  return <>placeholder</>;
};

const CgBundles = (props: Props) => {
  return (
    <div>
      <DataTabs />
      <Suspense fallback={<SearchBarFallback />}>
        <CgBundle />
      </Suspense>
    </div>
  );
};

export default CgBundles;

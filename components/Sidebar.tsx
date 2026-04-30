import React from "react";
import SubNavs from "./SubNavs";

type Props = {};

const Sidebar = (_props: Props) => {
  return (
    <aside
      className="hidden md:flex md:flex-col w-[9%] z-10 xl:w-[20%] xl:z-20 h-screen pt-32 overflow-hidden px-2 xl:px-4 pb-4 sticky top-0"
      style={{
        background: "linear-gradient(175deg, #071e2b 0%, #0b2e42 55%, #0e3a52 100%)",
        borderRight: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      <SubNavs />
    </aside>
  );
};

export default Sidebar;

import Image from "next/image";
import logo from "@/public/planetf-.png";

export const ScreenLoader = () => {
  return (
    <div className="text-[#164e63] w-full min-h-screen flex items-center justify-center">
      <Image src={logo} alt="Loading..." className="loader " />
    </div>
  );
};

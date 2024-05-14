import { Spinner } from "@/components/Spinner";

export const ScreenLoader = () => {
  return (
    <div className="text-[#164e63] w-full min-h-screen flex items-center justify-center">
      <Spinner />
    </div>
  );
};

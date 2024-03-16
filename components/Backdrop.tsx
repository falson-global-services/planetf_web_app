import React from "react";

type Props = {
  close: () => void;
};

const Backdrop = ({ close }: Props) => {
  return (
    <div
      onClick={close}
      className="fixed inset-0 w-full min-h-screen z-50 bg-black/50"
    />
  );
};

export default Backdrop;

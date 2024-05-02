import { SVGProps } from "react";

export const ArrowBack = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={9}
    height={17}
    fill="none"
    {...props}
  >
    <path
      fill="currentColor"
      d="M7.725 15.992a.504.504 0 1 0 .675-.75L1.144 8.68c-.188-.169-.188-.413 0-.581L8.4 1.76a.524.524 0 0 0 .056-.712.524.524 0 0 0-.712-.057L.488 7.35c-.638.562-.657 1.5-.02 2.08l7.257 6.563Z"
    />
  </svg>
);

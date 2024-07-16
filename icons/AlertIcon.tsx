import * as React from "react"
import { SVGProps } from "react"
export const AlertIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={20}
    height={20}
    fill="none"
    {...props}
  >
    <path
      fill="#164E63"
      d="M10 0C4.477 0 0 4.477 0 10s4.477 10 10 10 10-4.477 10-10S15.523 0 10 0Zm1 15H9v-2h2v2Zm0-4H9l-.5-6h3l-.5 6Z"
    />
  </svg>
)


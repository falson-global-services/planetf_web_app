import * as React from "react"
import { SVGProps } from "react"
export const CloseIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={46}
    height={46}
    fill="none"
    {...props}
  >
    <path
      stroke="#333"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M15.085 15.085 30.169 30.17m0-15.085L15.084 30.17"
    />
  </svg>
)


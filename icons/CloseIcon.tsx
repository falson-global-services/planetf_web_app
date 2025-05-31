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

export const MenuIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={30}
    height={22}
    fill="none"
    {...props}
  >
    <path
      fill="#000"
      d="M2.143 0h10.714a2.143 2.143 0 1 1 0 4.286H2.143a2.143 2.143 0 1 1 0-4.286Zm15 17.143h10.714a2.143 2.143 0 1 1 0 4.286H17.143a2.143 2.143 0 0 1 0-4.286Zm-15-8.572h25.714a2.143 2.143 0 1 1 0 4.286H2.143a2.143 2.143 0 1 1 0-4.286Z"
    />
  </svg>
)


import * as React from "react"
import { SVGProps } from "react"
export const CheckIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={164}
    height={163}
    fill="none"
    {...props}
  >
    <mask
      id="a"
      width={164}
      height={163}
      x={0}
      y={0}
      maskUnits="userSpaceOnUse"
      style={{
        maskType: "luminance",
      }}
    >
      <path fill="#fff" d="M163.5 0H.5v163h163V0Z" />
    </mask>
    <g strokeLinecap="round" mask="url(#a)">
      <path
        stroke="#46B061"
        strokeWidth={10}
        d="M82 45.58c19.824 0 35.92 16.096 35.92 35.92S101.824 117.42 82 117.42c-19.825 0-35.92-16.096-35.92-35.92 0-19.825 16.096-35.92 35.92-35.92Z"
      />
      <path
        stroke="#fff"
        strokeWidth={23}
        d="M63.675 81.862 80.88 97.861l42.339-42.18"
      />
      <path
        stroke="#46B061"
        strokeWidth={10}
        d="M63.675 81.862 80.88 97.861l42.339-42.18"
      />
    </g>
  </svg>
)


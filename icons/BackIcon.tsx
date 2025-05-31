import * as React from "react"
import { SVGProps } from "react"
export const BackIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={40}
    height={40}
    fill="none"
    {...props}
  >
    <path
      stroke="#000"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="m23.333 13.333-5.553 5.034c-1.484 1.345-1.484 1.921 0 3.266l5.553 5.034"
    />
    <path
      stroke="#000"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M20 36.667c9.204 0 16.666-7.462 16.666-16.667 0-9.205-7.462-16.667-16.666-16.667-9.205 0-16.667 7.462-16.667 16.667 0 9.205 7.462 16.667 16.667 16.667Z"
    />
  </svg>
)

export const SupportIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={70}
    height={70}
    fill="none"
    {...props}
  >
    <rect width={69} height={69} x={0.5} y={0.5} fill="#164E63" rx={19.5} />
    <rect width={69} height={69} x={0.5} y={0.5} stroke="#7F7F7F" rx={19.5} />
    <path
      stroke="#fff"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M45.667 31c-1.06-5.313-5.983-9.333-11.893-9.333-6.688 0-12.107 5.14-12.107 11.48 0 3.046 1.25 5.813 3.292 7.866.448.454.748 1.071.627 1.707a6.335 6.335 0 0 1-1.315 2.819 7.933 7.933 0 0 0 5.113-.788c.55-.291.826-.435 1.019-.464.136-.022.313-.002.597.046"
    />
    <path
      stroke="#fff"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M33.667 40.683c0 3.873 3.284 7.014 7.333 7.014.478 0 .95-.043 1.419-.13.337-.063.505-.095.623-.078.117.019.284.107.617.284.941.502 2.04.679 3.097.482a3.867 3.867 0 0 1-.797-1.722c-.073-.389.108-.766.381-1.042a6.827 6.827 0 0 0 1.994-4.808c0-3.875-3.284-7.016-7.334-7.016-4.049 0-7.333 3.141-7.333 7.016Z"
    />
  </svg>
)
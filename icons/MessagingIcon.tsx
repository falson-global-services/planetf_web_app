import * as React from "react";
import { SVGProps } from "react";
export const MessagingIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={23}
    height={24}
    fill="none"
    {...props}
  >
    <path
      fill="#F9D206"
      d="M13.624 0a9.324 9.324 0 0 1 8.14 13.874l1.141 2.987a1.435 1.435 0 0 1-1.727 1.893l-3.567-1A9.323 9.323 0 1 1 13.624 0Zm7.888 9.324a7.889 7.889 0 1 0-4.3 7.029l.25-.13 4.102 1.15-1.39-3.638.184-.301a7.847 7.847 0 0 0 1.154-4.11ZM9.374 22.951a9.302 9.302 0 0 0 7.068-3.242c-.824.224-1.672.348-2.525.37a7.854 7.854 0 0 1-4.541 1.438 7.868 7.868 0 0 1-3.59-.86l-.25-.13-4.102 1.15 1.39-3.639-.183-.3a7.85 7.85 0 0 1-1.155-4.11 7.852 7.852 0 0 1 1.383-4.462c.012-.853.125-1.702.337-2.529a9.301 9.301 0 0 0-3.154 6.99c0 1.651.43 3.204 1.183 4.55l-1.14 2.987a1.434 1.434 0 0 0 1.727 1.893l3.567-1a9.279 9.279 0 0 0 3.988.894"
    />
  </svg>
);

export const WhatsapIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={58}
    height={58}
    fill="none"
    {...props}
  >
    <g filter="url(#a)">
      <circle cx={29} cy={28} r={23} fill="#FDFDFD" />
      <path
        fill="#128807"
        d="M29 16c6.628 0 12 5.372 12 12s-5.372 12-12 12a11.945 11.945 0 0 1-6.036-1.626L17.004 40l1.623-5.962A11.944 11.944 0 0 1 17 28c0-6.628 5.372-12 12-12Zm-4.09 6.36-.24.01c-.155.01-.307.05-.446.12-.13.073-.249.166-.353.273-.144.136-.225.253-.313.367a3.277 3.277 0 0 0-.68 2.014c.003.588.157 1.16.397 1.696.49 1.082 1.298 2.228 2.364 3.29.257.256.509.512.78.751a11.339 11.339 0 0 0 4.608 2.455l.681.105c.222.012.444-.005.668-.016a2.39 2.39 0 0 0 1-.277c.156-.081.31-.169.459-.264 0 0 .051-.034.15-.108.162-.12.261-.205.396-.346.1-.103.186-.224.252-.362.093-.196.187-.569.225-.88.03-.237.02-.367.017-.447-.005-.129-.111-.262-.228-.318l-.698-.313s-1.044-.455-1.683-.746a.595.595 0 0 0-.21-.049.579.579 0 0 0-.454.153c-.006-.003-.087.066-.954 1.117a.42.42 0 0 1-.442.156 1.714 1.714 0 0 1-.23-.08c-.148-.062-.2-.086-.302-.129a7.23 7.23 0 0 1-1.89-1.204c-.15-.132-.291-.276-.435-.415a7.557 7.557 0 0 1-1.224-1.521l-.071-.114a1.108 1.108 0 0 1-.122-.246c-.046-.177.073-.318.073-.318s.291-.32.427-.492c.132-.168.244-.332.316-.448.141-.228.186-.462.111-.643a99.91 99.91 0 0 0-1.041-2.45c-.071-.16-.281-.275-.472-.298a5.326 5.326 0 0 0-.194-.02 4.064 4.064 0 0 0-.484.005l.242-.008Z"
      />
    </g>
    <defs>
      <filter
        id="a"
        width={58}
        height={58}
        x={0}
        y={0}
        colorInterpolationFilters="sRGB"
        filterUnits="userSpaceOnUse"
      >
        <feFlood floodOpacity={0} result="BackgroundImageFix" />
        <feColorMatrix
          in="SourceAlpha"
          result="hardAlpha"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
        />
        <feOffset dy={1} />
        <feGaussianBlur stdDeviation={3} />
        <feComposite in2="hardAlpha" operator="out" />
        <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
        <feBlend
          in2="BackgroundImageFix"
          result="effect1_dropShadow_850_1179"
        />
        <feBlend
          in="SourceGraphic"
          in2="effect1_dropShadow_850_1179"
          result="shape"
        />
      </filter>
    </defs>
  </svg>
);

export const CallIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={58}
    height={58}
    fill="none"
    {...props}
  >
    <g filter="url(#a)">
      <circle cx={29} cy={28} r={23} fill="#FDFDFD" />
      <path
        fill="#F9D206"
        d="m22.868 16.533 1.308-.418c1.224-.39 2.533.242 3.057 1.478l1.044 2.462c.456 1.073.203 2.334-.624 3.119l-2.298 2.183c.142 1.306.58 2.592 1.316 3.858a10.539 10.539 0 0 0 2.758 3.15l2.763-.922c1.047-.349 2.187.053 2.83.997l1.495 2.198c.748 1.097.614 2.61-.313 3.54l-.993.997c-.989.992-2.4 1.353-3.706.945-3.083-.962-5.917-3.816-8.504-8.564-2.59-4.755-3.503-8.791-2.741-12.104.32-1.394 1.313-2.505 2.61-2.92"
      />
    </g>
    <defs>
      <filter
        id="a"
        width={58}
        height={58}
        x={0}
        y={0}
        colorInterpolationFilters="sRGB"
        filterUnits="userSpaceOnUse"
      >
        <feFlood floodOpacity={0} result="BackgroundImageFix" />
        <feColorMatrix
          in="SourceAlpha"
          result="hardAlpha"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
        />
        <feOffset dy={1} />
        <feGaussianBlur stdDeviation={3} />
        <feComposite in2="hardAlpha" operator="out" />
        <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
        <feBlend
          in2="BackgroundImageFix"
          result="effect1_dropShadow_850_1183"
        />
        <feBlend
          in="SourceGraphic"
          in2="effect1_dropShadow_850_1183"
          result="shape"
        />
      </filter>
    </defs>
  </svg>
);

export const MailIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={58}
    height={58}
    fill="none"
    {...props}
  >
    <g filter="url(#a)">
      <circle cx={29} cy={28} r={23} fill="#FDFDFD" />
      <path
        fill="#3F3DC8"
        d="M28.429 35.143a7.993 7.993 0 0 1 11.428-7.223v-7.634A2.292 2.292 0 0 0 37.571 18H19.286A2.292 2.292 0 0 0 17 20.286V34a2.292 2.292 0 0 0 2.286 2.286h9.234a7.587 7.587 0 0 1-.091-1.143Zm-9.143-14.857L28.429 26l9.142-5.714v2.285l-9.142 5.715-9.143-5.715v-2.285ZM34.53 38.57l-4.045-4.045 1.611-1.612 2.423 2.423 4.846-4.846L41 32.103l-6.469 6.468Z"
      />
    </g>
    <defs>
      <filter
        id="a"
        width={58}
        height={58}
        x={0}
        y={0}
        colorInterpolationFilters="sRGB"
        filterUnits="userSpaceOnUse"
      >
        <feFlood floodOpacity={0} result="BackgroundImageFix" />
        <feColorMatrix
          in="SourceAlpha"
          result="hardAlpha"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
        />
        <feOffset dy={1} />
        <feGaussianBlur stdDeviation={3} />
        <feComposite in2="hardAlpha" operator="out" />
        <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
        <feBlend
          in2="BackgroundImageFix"
          result="effect1_dropShadow_850_1187"
        />
        <feBlend
          in="SourceGraphic"
          in2="effect1_dropShadow_850_1187"
          result="shape"
        />
      </filter>
    </defs>
  </svg>
);

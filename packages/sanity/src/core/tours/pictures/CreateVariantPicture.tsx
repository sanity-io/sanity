import {color} from './color'
import {PictureFrame} from './PictureFrame'

/** Guide picture `create-variant`. Source: see SOURCES.md. Decorative. @internal */
export function CreateVariantPicture() {
  return (
    <PictureFrame>
      <g transform="translate(24 3)">
        <rect
          x="40"
          y="30"
          width="76"
          height="86"
          rx="6"
          stroke={color.border}
          strokeDasharray="3 3"
        />
        <rect x="50" y="42" width="38" height="5" rx="2.5" fill={color.border} opacity="0.8" />
        <rect
          x="50"
          y="56"
          width="56"
          height="9"
          rx="2"
          stroke={color.border}
          strokeWidth="1"
          opacity="0.6"
        />
        <rect
          x="50"
          y="72"
          width="56"
          height="9"
          rx="2"
          stroke={color.border}
          strokeWidth="1"
          opacity="0.6"
        />
        <rect
          x="50"
          y="88"
          width="46"
          height="9"
          rx="2"
          stroke={color.border}
          strokeWidth="1"
          opacity="0.4"
        />
        <rect
          x="124"
          y="14"
          width="76"
          height="86"
          rx="6"
          fill={color.mutedBg}
          stroke={color.mutedFg}
        />
        <rect x="134" y="26" width="38" height="5" rx="2.5" fill={color.mutedFg} opacity="0.8" />
        <rect
          x="134"
          y="40"
          width="56"
          height="9"
          rx="2"
          stroke={color.mutedFg}
          strokeWidth="1"
          opacity="0.6"
        />
        <rect
          x="134"
          y="56"
          width="56"
          height="9"
          rx="2"
          stroke={color.mutedFg}
          strokeWidth="1"
          opacity="0.6"
        />
        <rect
          x="134"
          y="72"
          width="46"
          height="9"
          rx="2"
          stroke={color.mutedFg}
          strokeWidth="1"
          opacity="0.4"
        />
        <path d="M186 13 L195 22 L186 31 L177 22 Z" fill={color.variant} />
        <path d="M150 111 L157 118 L150 125 L143 118 Z" stroke={color.variant} strokeWidth="1.5" />
      </g>
    </PictureFrame>
  )
}

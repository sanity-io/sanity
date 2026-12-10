import {color} from './color'
import {PictureFrame} from './PictureFrame'

/** Guide picture `compare`. Source: see SOURCES.md. Decorative. @internal */
export function ComparePicture() {
  return (
    <PictureFrame>
      <g transform="translate(0 0)">
        <g transform="translate(26.5 29.5) scale(1)">
          <rect x="0" y="0" width="104" height="92" rx="3" fill={color.bg} stroke={color.mutedFg} />
          <circle cx="104" cy="0" r="6" fill={color.bg} stroke={color.bg} />
          <circle cx="104" cy="0" r="4" fill={color.published} stroke={color.published} />
          <rect
            x="124"
            y="0"
            width="104"
            height="92"
            rx="3"
            fill={color.bg}
            stroke={color.mutedFg}
          />
          <path d="M228 -7L235 0L228 7L221 0Z" fill={color.bg} stroke={color.bg} />
          <path d="M228 -5L233 0L228 5L223 0Z" fill={color.variant} stroke={color.variant} />
          <rect
            x="8"
            y="14"
            width="80"
            height="3"
            rx="1.5"
            fill={color.mutedFg}
            opacity="0.5"
            stroke="none"
          />
          <rect
            x="8"
            y="30"
            width="80"
            height="3"
            rx="1.5"
            fill={color.mutedFg}
            opacity="0.5"
            stroke="none"
          />
          <rect
            x="4"
            y="41"
            width="96"
            height="13"
            rx="3"
            fill={color.removed}
            fillOpacity="0.12"
            stroke={color.removed}
            strokeOpacity="0.5"
          />
          <rect x="8" y="46" width="64" height="3" rx="1.5" fill={color.removed} stroke="none" />
          <rect
            x="8"
            y="62"
            width="52"
            height="3"
            rx="1.5"
            fill={color.mutedFg}
            opacity="0.5"
            stroke="none"
          />
          <rect
            x="132"
            y="14"
            width="80"
            height="3"
            rx="1.5"
            fill={color.mutedFg}
            opacity="0.5"
            stroke="none"
          />
          <rect
            x="132"
            y="30"
            width="80"
            height="3"
            rx="1.5"
            fill={color.mutedFg}
            opacity="0.5"
            stroke="none"
          />
          <rect
            x="128"
            y="41"
            width="96"
            height="13"
            rx="3"
            fill={color.published}
            fillOpacity="0.12"
            stroke={color.published}
            strokeOpacity="0.5"
          />
          <rect
            x="132"
            y="46"
            width="64"
            height="3"
            rx="1.5"
            fill={color.published}
            stroke="none"
          />
          <rect
            x="132"
            y="62"
            width="52"
            height="3"
            rx="1.5"
            fill={color.mutedFg}
            opacity="0.5"
            stroke="none"
          />
        </g>
      </g>
    </PictureFrame>
  )
}

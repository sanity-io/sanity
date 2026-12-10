import {color} from './color'
import {PictureFrame} from './PictureFrame'

/** Guide picture `change-field`. Source: see SOURCES.md. Decorative. @internal */
export function ChangeFieldPicture() {
  return (
    <PictureFrame>
      <g transform="translate(0 0)">
        <g transform="translate(64.7 46) scale(1)">
          <path d="M0 7L7 0L40 0L40 52L0 52Z" fill={color.mutedBg} stroke={color.mutedFg} />
          <path d="M7 0L7 7L0 7" stroke={color.mutedFg} />
          <rect
            x="6"
            y="13"
            width="28"
            height="3"
            rx="1.5"
            fill={color.mutedFg}
            opacity="0.5"
            stroke="none"
          />
          <rect
            x="6"
            y="20"
            width="28"
            height="3"
            rx="1.5"
            fill={color.mutedFg}
            opacity="0.5"
            stroke="none"
          />
          <rect
            x="6"
            y="27"
            width="16.8"
            height="3"
            rx="1.5"
            fill={color.mutedFg}
            opacity="0.5"
            stroke="none"
          />
          <rect
            x="72"
            y="16"
            width="80"
            height="20"
            rx="3"
            fill={color.bg}
            stroke={color.mutedFg}
          />
          <path d="M40 26L72 26" stroke={color.mutedFg} />
          <rect
            x="78"
            y="24.5"
            width="50"
            height="3"
            rx="1.5"
            fill={color.mutedFg}
            opacity="0.5"
            stroke="none"
          />
          <path d="M152 9.4L158.6 16L152 22.6L145.4 16Z" fill={color.bg} stroke={color.bg} />
          <path
            d="M152 11.4L156.6 16L152 20.6L147.4 16Z"
            fill={color.variant}
            stroke={color.variant}
          />
        </g>
      </g>
    </PictureFrame>
  )
}

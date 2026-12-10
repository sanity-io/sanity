import {color} from './color'
import {PictureFrame} from './PictureFrame'

/** Guide picture `definitions`. Source: see SOURCES.md. Decorative. @internal */
export function DefinitionsPicture() {
  return (
    <PictureFrame>
      <g transform="translate(44 9.5)">
        <g transform="translate(16 38.5)">
          <rect x="0" y="4" width="74" height="40" rx="3" fill={color.bg} stroke={color.mutedFg} />
          <rect x="6" y="18.5" width="62" height="3" rx="1.5" fill={color.mutedFg} opacity="0.5" />
          <rect
            x="6"
            y="26.5"
            width="37.2"
            height="3"
            rx="1.5"
            fill={color.mutedFg}
            opacity="0.5"
          />
          <path d="M104 17L111 24L104 31L97 24Z" fill={color.variant} stroke={color.variant} />
          <path d="M74 24L97 24" stroke={color.mutedFg} />
          <circle cx="160" cy="0" r="8" fill={color.bg} stroke={color.mutedFg} />
          <circle cx="160" cy="-1.9" r="2.2" stroke={color.mutedFg} />
          <path d="M156 4.5Q160 -0.5 164 4.5" stroke={color.mutedFg} />
          <path d="M111 24L128 24Q132 24 132 20L132 4Q132 0 136 0L152 0" stroke={color.mutedFg} />
          <circle cx="160" cy="24" r="8" fill={color.bg} stroke={color.mutedFg} />
          <circle cx="160" cy="22.1" r="2.2" stroke={color.mutedFg} />
          <path d="M156 28.5Q160 23.5 164 28.5" stroke={color.mutedFg} />
          <path d="M111 24L152 24" stroke={color.mutedFg} opacity="0.6" />
          <circle cx="160" cy="48" r="8" fill={color.bg} stroke={color.mutedFg} />
          <circle cx="160" cy="46.1" r="2.2" stroke={color.mutedFg} />
          <path d="M156 52.5Q160 47.5 164 52.5" stroke={color.mutedFg} />
          <path
            d="M111 24L128 24Q132 24 132 28L132 44Q132 48 136 48L152 48"
            stroke={color.mutedFg}
          />
        </g>
      </g>
    </PictureFrame>
  )
}

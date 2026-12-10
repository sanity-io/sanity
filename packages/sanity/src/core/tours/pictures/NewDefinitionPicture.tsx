import {color} from './color'
import {PictureFrame} from './PictureFrame'

/** Guide picture `new-definition`. Source: see SOURCES.md. Decorative. @internal */
export function NewDefinitionPicture() {
  return (
    <PictureFrame>
      <g transform="translate(0 0)">
        <g transform="translate(60.5 48) scale(1)">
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
          <path d="M104 17L111 24L104 31L97 24Z" fill={color.bg} stroke={color.variant} />
          <path d="M74 24L97 24" stroke={color.mutedFg} />
          <path d="M160 17L167 24L160 31L153 24Z" fill={color.variant} stroke={color.variant} />
          <path d="M153 24L148 26.8L148 21.2Z" fill={color.mutedFg} stroke={color.mutedFg} />
          <path d="M111 24L148 24" stroke={color.mutedFg} />
        </g>
      </g>
    </PictureFrame>
  )
}

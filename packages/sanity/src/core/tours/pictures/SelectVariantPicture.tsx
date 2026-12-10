import {color} from './color'
import {PictureFrame} from './PictureFrame'

/** Guide picture `select-variant`. Source: see SOURCES.md. Decorative. @internal */
export function SelectVariantPicture() {
  return (
    <PictureFrame>
      <g transform="translate(46 9.5)">
        <g transform="translate(35 48.5)">
          <rect x="0" y="0" width="28" height="28" rx="4" fill={color.bg} stroke={color.mutedFg} />
          <path d="M84 7L91 14L84 21L77 14Z" fill={color.variant} stroke={color.variant} />
          <path d="M28 14L77 14" stroke={color.mutedFg} />
          <rect x="97" y="12.5" width="28" height="3" rx="1.5" fill={color.mutedFg} opacity="0.5" />
        </g>
      </g>
    </PictureFrame>
  )
}

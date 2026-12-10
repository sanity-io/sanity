import {color} from './color'
import {PictureFrame} from './PictureFrame'

/** Guide picture `inventory`. Source: see SOURCES.md. Decorative. @internal */
export function InventoryPicture() {
  return (
    <PictureFrame>
      <g transform="translate(44 31)">
        <rect x="30" y="2" width="140" height="9" rx="2" />
        <rect x="30" y="4" width="36.4" height="3.5" rx="1.8" fill={color.mutedFg} opacity="0.8" />
        <circle cx="166" cy="6" r="2.5" fill={color.published} stroke="none" />
        <rect x="30" y="14" width="140" height="18" rx="4" fill={color.selected} />
        <rect x="37" y="19" width="47.6" height="3" rx="1.5" fill={color.bg} />
        <rect
          x="37"
          y="24.5"
          width="30.8"
          height="2.5"
          rx="1.2"
          fill={color.bg}
          fillOpacity="0.6"
        />
        <path d="M160 19 L164 23 L160 27 L156 23 Z" fill={color.bg} />
        <rect
          x="30"
          y="38"
          width="140"
          height="18"
          rx="4"
          fill={color.selected}
          fillOpacity="0.08"
          stroke={color.selected}
          strokeDasharray="3.5 2.5"
        />
        <rect x="37" y="43" width="47.6" height="3" rx="1.5" fill={color.selected} opacity="0.7" />
        <rect x="37" y="48.5" width="30.8" height="2.5" rx="1.2" fill={color.selected} />
        <path
          d="M160 43 L164 47 L160 51 L156 47 Z"
          fill={color.selected}
          fillOpacity="0.08"
          stroke={color.selected}
          strokeWidth="2"
          strokeDasharray="0 3.2"
        />
        <rect
          x="30"
          y="62"
          width="140"
          height="18"
          rx="4"
          stroke={color.border}
          strokeDasharray="3 3"
        />
        <rect x="37" y="67" width="47.6" height="3" rx="1.5" fill={color.border} />
        <rect x="37" y="72.5" width="30.8" height="2.5" rx="1.2" fill={color.border} />
        <path d="M160 67 L164 71 L160 75 L156 71 Z" stroke={color.variant} strokeWidth="1.5" />
      </g>
    </PictureFrame>
  )
}

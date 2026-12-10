import {color} from './color'
import {PictureFrame} from './PictureFrame'

/** Guide picture `group-list`. Source: see SOURCES.md. Decorative. @internal */
export function GroupListPicture() {
  return (
    <PictureFrame>
      <g transform="translate(44 14.1)">
        <rect x="30" y="4" width="36.4" height="3.5" rx="1.8" fill={color.mutedFg} opacity="0.8" />
        <rect
          x="156"
          y="1.8"
          width="14"
          height="8"
          rx="4"
          fill={color.mutedBg}
          stroke={color.mutedFg}
        />
        <rect
          x="30"
          y="14"
          width="140"
          height="18"
          rx="4"
          fill={color.mutedBg}
          stroke={color.mutedFg}
        />
        <rect x="37" y="19" width="47.6" height="3" rx="1.5" fill={color.mutedFg} opacity="0.8" />
        <rect
          x="37"
          y="24.5"
          width="30.8"
          height="2.5"
          rx="1.2"
          fill={color.mutedFg}
          opacity="0.5"
        />
        <path d="M160 19 L164 23 L160 27 L156 23 Z" fill={color.variant} />
        <rect
          x="30"
          y="36"
          width="140"
          height="18"
          rx="4"
          fill={color.mutedBg}
          stroke={color.mutedFg}
        />
        <rect x="37" y="41" width="47.6" height="3" rx="1.5" fill={color.mutedFg} opacity="0.8" />
        <rect
          x="37"
          y="46.5"
          width="30.8"
          height="2.5"
          rx="1.2"
          fill={color.mutedFg}
          opacity="0.5"
        />
        <path d="M160 41 L164 45 L160 49 L156 45 Z" fill={color.variant} />
        <rect x="30" y="64" width="36.4" height="3.5" rx="1.8" fill={color.mutedFg} opacity="0.8" />
        <rect
          x="156"
          y="61.8"
          width="14"
          height="8"
          rx="4"
          fill={color.mutedBg}
          stroke={color.mutedFg}
        />
        <rect
          x="30"
          y="74"
          width="140"
          height="18"
          rx="4"
          stroke={color.border}
          strokeDasharray="3 3"
        />
        <rect x="37" y="79" width="47.6" height="3" rx="1.5" fill={color.border} />
        <rect x="37" y="84.5" width="30.8" height="2.5" rx="1.2" fill={color.border} />
        <path d="M160 79 L164 83 L160 87 L156 83 Z" stroke={color.variant} strokeWidth="1.5" />
        <rect
          x="30"
          y="96"
          width="140"
          height="18"
          rx="4"
          stroke={color.border}
          strokeDasharray="3 3"
        />
        <rect x="37" y="101" width="47.6" height="3" rx="1.5" fill={color.border} />
        <rect x="37" y="106.5" width="30.8" height="2.5" rx="1.2" fill={color.border} />
        <path d="M160 101 L164 105 L160 109 L156 105 Z" stroke={color.variant} strokeWidth="1.5" />
      </g>
    </PictureFrame>
  )
}

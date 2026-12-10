import {color} from './color'
import {PictureFrame} from './PictureFrame'

/** Guide picture `practice-copy`. Source: see SOURCES.md. Decorative. @internal */
export function PracticeCopyPicture() {
  return (
    <PictureFrame>
      <g transform="translate(0 0)">
        <g transform="translate(88.6 111.9) scale(1)">
          <path
            d="M-14.3 0L101.9 -58.1L125.2 -46.5L8.9 11.6Z"
            fill={color.bg}
            stroke={color.mutedFg}
            strokeOpacity="0.4"
          />
          <path
            d="M7.2 -33.4L13.4 -43.5L35.8 -54.7L35.8 -10.7L7.2 3.6Z"
            fill={color.mutedBg}
            stroke={color.mutedFg}
          />
          <path d="M13.4 -43.5L13.4 -36.5L7.2 -33.4" stroke={color.mutedFg} />
          <path d="M12.5 -29.1L30.4 -38" stroke={color.mutedFg} opacity="0.6" />
          <path d="M12.5 -22.1L30.4 -31" stroke={color.mutedFg} opacity="0.6" />
          <path d="M12.5 -15.1L23.2 -20.5" stroke={color.mutedFg} opacity="0.6" />
          <circle cx="35.8" cy="-54.7" r="5.6" fill={color.bg} stroke={color.bg} />
          <circle cx="35.8" cy="-54.7" r="3.6" fill={color.published} stroke={color.published} />
          <g opacity="0.7">
            <path
              d="M80.5 -70.1L86.7 -80.2L109.1 -91.4L109.1 -47.4L80.5 -33.1Z"
              fill={color.mutedBg}
              stroke={color.mutedFg}
            />
            <path d="M86.7 -80.2L86.7 -73.2L80.5 -70.1" stroke={color.mutedFg} />
            <path d="M85.8 -65.8L103.7 -74.7" stroke={color.mutedFg} opacity="0.6" />
            <path d="M85.8 -58.8L96.6 -64.1" stroke={color.mutedFg} opacity="0.6" />
          </g>
          <g opacity="0.7">
            <path
              d="M84.9 -51.3L99.2 -58.5L99.2 -50.5L84.9 -43.3Z"
              fill={color.mutedBg}
              stroke={color.mutedFg}
            />
            <path d="M88.5 -49.1L95.7 -52.7" stroke={color.mutedFg} />
          </g>
          <path
            d="M75.1 -52.4L71.9 -47.7L69.4 -52.7Z"
            fill={color.mutedFg}
            stroke={color.mutedFg}
          />
          <path d="M44.7 -37.2L70.6 -50.2" stroke={color.mutedFg} />
        </g>
      </g>
    </PictureFrame>
  )
}

import {color} from './color'
import {PictureFrame} from './PictureFrame'

/** Guide picture `publish`. Source: see SOURCES.md. Decorative. @internal */
export function PublishPicture() {
  return (
    <PictureFrame>
      <g transform="translate(-16 -18)">
        <g transform="translate(52.5 119.5)">
          <path
            d="M-21.5 0L39.3 -30.4L113.9 6.9L53.1 37.3Z"
            fill={color.bg}
            stroke={color.mutedFg}
            strokeOpacity="0.4"
          />
          <g opacity="0.6">
            <path
              d="M0 -57L6.3 -67.1L39.3 -83.7L39.3 -19.7L0 0Z"
              fill={color.mutedBg}
              stroke={color.mutedFg}
            />
            <path d="M6.3 -67.1L6.3 -60.1L0 -57" stroke={color.mutedFg} />
            <path d="M5.4 -52.7L34 -67" stroke={color.mutedFg} opacity="0.6" />
            <path d="M5.4 -45.7L22.5 -54.3" stroke={color.mutedFg} opacity="0.6" />
          </g>
          <circle cx="39.3" cy="-83.7" r="5.6" fill={color.bg} stroke={color.bg} />
          <circle cx="39.3" cy="-83.7" r="3.6" fill={color.bg} stroke={color.draft} />
          <g opacity="0.7">
            <path
              d="M17.7 -48.1L24 -58.3L57 -74.8L57 -10.8L17.7 8.9Z"
              fill={color.mutedBg}
              stroke={color.mutedFg}
            />
            <path d="M24 -58.3L24 -51.3L17.7 -48.1" stroke={color.mutedFg} />
            <path d="M23.1 -43.8L51.7 -58.1" stroke={color.mutedFg} opacity="0.6" />
            <path d="M23.1 -36.8L40.2 -45.4" stroke={color.mutedFg} opacity="0.6" />
          </g>
          <circle cx="57" cy="-74.8" r="5.6" fill={color.bg} stroke={color.bg} />
          <circle cx="57" cy="-74.8" r="3.6" fill={color.bg} stroke={color.draft} />
          <g opacity="0.9">
            <path
              d="M35.4 -39.3L41.7 -49.4L74.7 -66L74.7 -2L35.4 17.7Z"
              fill={color.mutedBg}
              stroke={color.mutedFg}
            />
            <path d="M41.7 -49.4L41.7 -42.4L35.4 -39.3" stroke={color.mutedFg} />
            <path d="M40.8 -35L69.4 -49.3" stroke={color.mutedFg} opacity="0.6" />
            <path d="M40.8 -28L57.9 -36.6" stroke={color.mutedFg} opacity="0.6" />
          </g>
          <circle cx="74.7" cy="-66" r="5.6" fill={color.bg} stroke={color.bg} />
          <circle cx="74.7" cy="-66" r="3.6" fill={color.bg} stroke={color.draft} />
          <path
            d="M53.1 -30.4L59.4 -40.6L92.4 -57.1L92.4 6.9L53.1 26.6Z"
            fill={color.mutedBg}
            stroke={color.mutedFg}
          />
          <path d="M59.4 -40.6L59.4 -33.6L53.1 -30.4" stroke={color.mutedFg} />
          <path d="M58.5 -26.1L87.1 -40.4" stroke={color.mutedFg} opacity="0.6" />
          <path d="M58.5 -19.1L75.6 -27.7" stroke={color.mutedFg} opacity="0.6" />
          <path d="M92.4 -63.7L99 -57.1L92.4 -50.5L85.8 -57.1Z" fill={color.bg} stroke={color.bg} />
          <path
            d="M92.4 -61.7L97 -57.1L92.4 -52.5L87.8 -57.1Z"
            fill={color.bg}
            stroke={color.variant}
          />
          <circle cx="39.3" cy="-83.7" r="3.6" fill={color.published} stroke={color.published} />
          <circle cx="57" cy="-74.8" r="3.6" fill={color.published} stroke={color.published} />
          <circle cx="74.7" cy="-66" r="3.6" fill={color.published} stroke={color.published} />
          <path
            d="M92.4 -61.7L97 -57.1L92.4 -52.5L87.8 -57.1Z"
            fill={color.variant}
            stroke={color.variant}
          />
          <rect
            x="116.4"
            y="-96.2"
            width="120"
            height="36"
            rx="4"
            fill={color.bg}
            stroke={color.mutedFg}
          />
          <rect
            x="122.4"
            y="-86.7"
            width="64.8"
            height="3"
            rx="1.5"
            fill={color.mutedFg}
            opacity="0.5"
          />
          <circle cx="130.4" cy="-71.2" r="3.4" fill={color.published} stroke={color.published} />
          <circle cx="142.4" cy="-71.2" r="3.4" fill={color.published} stroke={color.published} />
          <circle cx="154.4" cy="-71.2" r="3.4" fill={color.published} stroke={color.published} />
          <path
            d="M166.4 -75.6L170.8 -71.2L166.4 -66.8L162 -71.2Z"
            fill={color.variant}
            stroke={color.variant}
          />
        </g>
      </g>
    </PictureFrame>
  )
}

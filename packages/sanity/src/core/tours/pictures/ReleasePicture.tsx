import {color} from './color'
import {PictureFrame} from './PictureFrame'

/** Guide picture `release`. Source: see SOURCES.md. Decorative. @internal */
export function ReleasePicture() {
  return (
    <PictureFrame>
      <g transform="translate(44 9.5)">
        <g transform="translate(68.4 78.5)">
          <path
            d="M-14.3 0L25 -19.7L77.4 6.5L38.1 26.2Z"
            fill={color.bg}
            stroke={color.mutedFg}
            strokeOpacity="0.4"
          />
          <g opacity="0.6">
            <path
              d="M0 -33L6.3 -43.1L25 -52.5L25 -12.5L0 0Z"
              fill={color.mutedBg}
              stroke={color.mutedFg}
            />
            <path d="M6.3 -43.1L6.3 -36.1L0 -33" stroke={color.mutedFg} />
            <path d="M5.4 -28.7L19.7 -35.8" stroke={color.mutedFg} opacity="0.6" />
            <path d="M5.4 -21.7L14 -26" stroke={color.mutedFg} opacity="0.6" />
          </g>
          <circle cx="25" cy="-52.5" r="5.6" fill={color.bg} stroke={color.bg} />
          <circle cx="25" cy="-52.5" r="3.6" fill={color.bg} stroke={color.draft} />
          <g opacity="0.7">
            <path
              d="M12.7 -26.6L19 -36.8L37.7 -46.2L37.7 -6.2L12.7 6.4Z"
              fill={color.mutedBg}
              stroke={color.mutedFg}
            />
            <path d="M19 -36.8L19 -29.8L12.7 -26.6" stroke={color.mutedFg} />
            <path d="M18.1 -22.3L32.4 -29.5" stroke={color.mutedFg} opacity="0.6" />
            <path d="M18.1 -15.3L26.6 -19.6" stroke={color.mutedFg} opacity="0.6" />
          </g>
          <circle cx="37.7" cy="-46.2" r="5.6" fill={color.bg} stroke={color.bg} />
          <circle cx="37.7" cy="-46.2" r="3.6" fill={color.bg} stroke={color.draft} />
          <g opacity="0.9">
            <path
              d="M25.4 -20.3L31.7 -30.4L50.4 -39.8L50.4 0.2L25.4 12.7Z"
              fill={color.mutedBg}
              stroke={color.mutedFg}
            />
            <path d="M31.7 -30.4L31.7 -23.4L25.4 -20.3" stroke={color.mutedFg} />
            <path d="M30.8 -16L45.1 -23.1" stroke={color.mutedFg} opacity="0.6" />
            <path d="M30.8 -9L39.3 -13.3" stroke={color.mutedFg} opacity="0.6" />
          </g>
          <circle cx="50.4" cy="-39.8" r="5.6" fill={color.bg} stroke={color.bg} />
          <circle cx="50.4" cy="-39.8" r="3.6" fill={color.bg} stroke={color.draft} />
          <path
            d="M38.1 -14L44.3 -24.1L63.1 -33.5L63.1 6.5L38.1 19Z"
            fill={color.mutedBg}
            stroke={color.mutedFg}
          />
          <path d="M44.3 -24.1L44.3 -17.1L38.1 -14" stroke={color.mutedFg} />
          <path d="M43.5 -9.6L57.8 -16.8" stroke={color.mutedFg} opacity="0.6" />
          <path d="M43.5 -2.6L52 -6.9" stroke={color.mutedFg} opacity="0.6" />
          <path
            d="M63.1 -40.1L69.7 -33.5L63.1 -26.9L56.5 -33.5Z"
            fill={color.bg}
            stroke={color.bg}
          />
          <path
            d="M63.1 -38.1L67.7 -33.5L63.1 -28.9L58.5 -33.5Z"
            fill={color.bg}
            stroke={color.variant}
          />
        </g>
      </g>
    </PictureFrame>
  )
}

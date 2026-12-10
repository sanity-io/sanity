import {color} from './color'
import {PictureFrame} from './PictureFrame'

/** Guide picture `clean-up`. Source: see SOURCES.md. Decorative. @internal */
export function CleanUpPicture() {
  return (
    <PictureFrame>
      <g transform="translate(0 0)">
        <g transform="translate(79 126.2) scale(1)">
          <path
            d="M0 -33L6.3 -43.1L26.8 -53.4L26.8 -13.4L0 0Z"
            fill={color.mutedBg}
            stroke={color.mutedFg}
          />
          <path d="M6.3 -43.1L6.3 -36.1L0 -33" stroke={color.mutedFg} />
          <path d="M5.4 -28.7L21.5 -36.7" stroke={color.mutedFg} opacity="0.6" />
          <path d="M5.4 -21.7L15 -26.5" stroke={color.mutedFg} opacity="0.6" />
          <path d="M26.8 -60L33.4 -53.4L26.8 -46.8L20.2 -53.4Z" fill={color.bg} stroke={color.bg} />
          <path
            d="M26.8 -58L31.4 -53.4L26.8 -48.8L22.2 -53.4Z"
            fill={color.variant}
            stroke={color.variant}
          />
          <g opacity="0.7">
            <path
              d="M48.3 -57.1L54.5 -67.3L75.1 -77.5L75.1 -37.5L48.3 -24.1Z"
              fill={color.mutedBg}
              stroke={color.mutedFg}
            />
            <path d="M54.5 -67.3L54.5 -60.3L48.3 -57.1" stroke={color.mutedFg} />
            <path d="M53.6 -52.8L69.7 -60.9" stroke={color.mutedFg} opacity="0.6" />
            <path d="M53.6 -45.8L63.3 -50.6" stroke={color.mutedFg} opacity="0.6" />
          </g>
          <path
            d="M75.1 -84.1L81.7 -77.5L75.1 -70.9L68.5 -77.5Z"
            fill={color.bg}
            stroke={color.bg}
          />
          <path
            d="M75.1 -82.1L79.7 -77.5L75.1 -72.9L70.5 -77.5Z"
            fill={color.bg}
            stroke={color.variant}
          />
          <g opacity="0.4">
            <path
              d="M96.6 -81.3L102.8 -91.4L123.4 -101.7L123.4 -61.7L96.6 -48.3Z"
              fill={color.mutedBg}
              stroke={color.mutedFg}
            />
            <path d="M102.8 -91.4L102.8 -84.4L96.6 -81.3" stroke={color.mutedFg} />
            <path d="M101.9 -77L118 -85" stroke={color.mutedFg} opacity="0.6" />
            <path d="M101.9 -70L111.6 -74.8" stroke={color.mutedFg} opacity="0.6" />
          </g>
          <path
            d="M123.4 -108.3L130 -101.7L123.4 -95.1L116.8 -101.7Z"
            fill={color.bg}
            stroke={color.bg}
          />
          <path
            d="M123.4 -106.3L128 -101.7L123.4 -97.1L118.8 -101.7Z"
            fill={color.bg}
            stroke={color.variant}
          />
        </g>
      </g>
    </PictureFrame>
  )
}

import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {COLOR_HUES, hues} from '@sanity/color'
import * as stylex from '@stylexjs/stylex'
import {darken, hasBadContrast, lighten, readableColor} from 'color2k'
import {useState} from 'react'

const styles = stylex.create({
  text: {
    fontFamily: primitives['--sanity-font-family-sans'],
    fontWeight: primitives['--sanity-font-text-weight-medium'],
    fontSize: primitives['--sanity-font-text-1-font-size'],
    transform: 'translateY(1px)',
  },
})

function pseudoRandomNumber(seed: string) {
  const hashCode = seed
    .split('')
    .reduce((prevHash, currVal) => ((prevHash << 5) - prevHash + currVal.charCodeAt(0)) | 0, 0)
  return Math.abs((hashCode * 16807) % 2147483647) / 2147483647
}

const possibleTints = ['300', '400', '500', '600', '700'] as const

function DefaultIcon({title, subtitle}: {title: string; subtitle: string}): React.JSX.Element {
  const [rng1] = useState(() => pseudoRandomNumber(`${title} ${subtitle}`))

  const huesWithoutGray = COLOR_HUES.filter((hue) => hue !== 'gray')
  const colorHue = huesWithoutGray[Math.floor(rng1 * huesWithoutGray.length)]
  const [rng2] = useState(() => pseudoRandomNumber(rng1.toString()))
  const tint = possibleTints[Math.floor(rng2 * possibleTints.length)]
  const color = hues[colorHue][tint].hex

  const letters = title
    // split by whitespace
    .split(/\s/g)
    // replace all non-word characters with empty string (Unicode-aware)
    .map((word) => word.replace(/[^\p{L}\p{N}]/gu, ''))
    // remove empty strings
    .filter(Boolean)
    // take the first two words
    .slice(0, 2)
    // grab the first character (Unicode-aware to handle emojis/surrogate pairs correctly)
    .map((i) => [...i][0]?.toUpperCase() ?? '')

  const darkened = darken(color, 0.4)
  const lightened = lighten(color, 0.4)

  const textColor = !hasBadContrast(color, 'readable', darkened)
    ? darkened
    : !hasBadContrast(color, 'readable', lightened)
      ? lightened
      : readableColor(color)

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
      <rect width={32} height={32} rx={2} fill={color} />
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        alignmentBaseline="middle"
        dominantBaseline="middle"
        fill={textColor}
        {...stylex.props(styles.text)}
      >
        {letters}
      </text>
    </svg>
  )
}

/**
 * Creates an icon element based on the input title
 * @internal
 */
export function createDefaultIcon(title: string, subtitle: string) {
  return <DefaultIcon title={title} subtitle={subtitle} />
}

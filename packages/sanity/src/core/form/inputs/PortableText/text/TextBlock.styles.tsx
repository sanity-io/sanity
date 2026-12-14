import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {Box, type BoxProps, Flex, type FlexProps, Text, useTheme_v2} from '../../../../../kit'
import {sx} from '../../../../../kit/sx'
import {DEBUG} from '../../../../changeIndicators/constants'
import {TextContainer} from './textStyles'

const MARKER_OVERLAY = ':is(*) > div::before'
const TEXT_SELECTION = ':is(*) *::selection'

const rootStyles = stylex.create({
  root: {
    '--marker-bg-color': {
      'default': 'transparent',
      ':is([data-markers]):not([data-warning]):not([data-error])': `light-dark(${primitives['--sanity-palette-purple-50']}, ${primitives['--sanity-palette-purple-950']})`,
      ':is([data-warning]):not([data-error])': semantic['--sanity-color-ghost-caution-hovered-bg'],
      ':is([data-error])': semantic['--sanity-color-ghost-critical-hovered-bg'],
    },
    '--card-border-color': {
      'default': null,
      ':is([data-warning]):not([data-error])':
        semantic['--sanity-color-ghost-caution-enabled-border'],
      ':is([data-error])': semantic['--sanity-color-ghost-critical-enabled-border'],
    },
    'position': {default: 'relative', [MARKER_OVERLAY]: 'absolute'},
    // The overlay is the pseudo-element of the block's first child, which paints the marker
    // colour a little beyond the block, behind its text.
    'content': {default: null, [MARKER_OVERLAY]: '""'},
    'top': {default: null, [MARKER_OVERLAY]: -4},
    'bottom': {default: null, [MARKER_OVERLAY]: -4},
    'left': {default: null, [MARKER_OVERLAY]: -4},
    'right': {default: null, [MARKER_OVERLAY]: -4},
    'borderRadius': {default: null, [MARKER_OVERLAY]: primitives['--sanity-radius-2']},
    'backgroundColor': {default: null, [MARKER_OVERLAY]: 'var(--marker-bg-color)'},
    'zIndex': {default: null, [MARKER_OVERLAY]: -1},
    'pointerEvents': {default: null, [MARKER_OVERLAY]: 'none'},
  },
  blendLight: {mixBlendMode: 'multiply'},
  blendDark: {mixBlendMode: 'screen'},
})

const markerStyles = stylex.create({
  number1: {
    '::before': {content: 'counter(list-level-1) "."'},
  },
  number2: {
    '::before': {content: 'counter(list-level-2, lower-alpha) "."'},
  },
  number3: {
    '::before': {content: 'counter(list-level-3, lower-roman) "."'},
  },
  number4: {
    '::before': {content: 'counter(list-level-4) "."'},
  },
  number5: {
    '::before': {content: 'counter(list-level-5, lower-alpha) "."'},
  },
  number6: {
    '::before': {content: 'counter(list-level-6, lower-roman) "."'},
  },
  number7: {
    '::before': {content: 'counter(list-level-7) "."'},
  },
  number8: {
    '::before': {content: 'counter(list-level-8, lower-alpha) "."'},
  },
  number9: {
    '::before': {content: 'counter(list-level-9, lower-roman) "."'},
  },
  number10: {
    '::before': {content: 'counter(list-level-10) "."'},
  },
  bullet0: {
    '::before': {content: '"●"', fontSize: '0.46666em'},
  },
  bullet1: {
    '::before': {content: '"○"', fontSize: '0.46666em'},
  },
  bullet2: {
    '::before': {content: '"■"', fontSize: '0.46666em'},
  },
  bulletSpan: {
    position: 'relative',
    top: '-0.1875em',
  },
})

const NUMBER_MARKERS = [
  markerStyles.number1,
  markerStyles.number2,
  markerStyles.number3,
  markerStyles.number4,
  markerStyles.number5,
  markerStyles.number6,
  markerStyles.number7,
  markerStyles.number8,
  markerStyles.number9,
  markerStyles.number10,
] as const
const BULLET_MARKERS = [markerStyles.bullet0, markerStyles.bullet1, markerStyles.bullet2] as const

const styles = stylex.create({
  wrapper: {
    position: 'relative',
  },
  listPrefixWrapper: {
    userSelect: 'none',
    whiteSpace: 'nowrap',
  },
  listPrefix: {
    position: 'absolute',
    marginLeft: '-4.5rem',
    width: '3.75rem',
    textAlign: 'right',
    boxSizing: 'border-box',
  },
  numberPrefix: {
    fontVariantNumeric: 'tabular-nums',
  },
  text: {
    overflowWrap: 'anywhere',
    textTransform: 'none',
    whiteSpace: 'pre-wrap',
    fontFamily: primitives['--sanity-font-family-sans'],
    flex: 1,
    backgroundColor: {
      default: null,
      [TEXT_SELECTION]: `color-mix(in srgb, ${semantic['--sanity-color-focus-ring']} 30%, transparent)`,
    },
  },
  blockActionsOuter: {
    lineHeight: 0,
    width: 25,
    position: 'relative',
  },
  blockActionsInner: {
    userSelect: 'none',
    position: 'absolute',
    right: 0,
    // Centres the 25px action button on the cap height of the first line of text
    top: `calc(0px - ((${primitives['--sanity-font-text-1-line-height']} - ${primitives['--sanity-font-text-1-ascender']} - ${primitives['--sanity-font-text-1-descender']} + ${primitives['--sanity-space-2']} * 2) - (${primitives['--sanity-font-text-2-line-height']} - ${primitives['--sanity-font-text-2-ascender']} - ${primitives['--sanity-font-text-2-descender']})) / 2)`,
  },
  tooltipBox: {
    maxWidth: 250,
  },
  textFlex: {
    position: 'relative',
  },
  indent: (level: number) => ({
    paddingLeft: level * 32,
  }),
  changeIndicator: {
    position: 'absolute',
    width: primitives['--sanity-space-2'],
    right: 0,
    top: 0,
    bottom: 0,
    paddingLeft: primitives['--sanity-space-1'],
    paddingRight: primitives['--sanity-space-2'],
    userSelect: 'none',
  },
  changeIndicatorDebug: {
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'red',
  },
  changeIndicatorHidden: {
    display: 'none',
  },
})

/**
 * The root of a text block. Its `data-markers`, `data-warning` and `data-error` attributes pick the
 * colour of the overlay behind the block's text.
 */
export function TextRoot(props: ComponentProps<'div'>) {
  const {className, style, ...rest} = props
  const dark = useTheme_v2().color._dark
  return (
    <div
      {...rest}
      {...sx(
        [rootStyles.root, dark ? rootStyles.blendDark : rootStyles.blendLight],
        className,
        style,
      )}
    />
  )
}

export function TextBlockWrapper(props: BoxProps) {
  return <Box {...props} xstyle={[styles.wrapper, props.xstyle]} />
}

export function TextContent(props: ComponentProps<'div'>) {
  const {className, style, ...rest} = props
  return <div {...rest} {...sx([styles.text], className, style)} />
}

/**
 * The marker of a list item: a counter (`number`) or a glyph (`bullet`), drawn by the pseudo-element
 * of the span inside, so it never becomes text the editor can select or copy.
 */
export function ListPrefix(props: {level: number; listItem: string}) {
  const {level, listItem} = props
  const index = Math.min(Math.max(level, 1), NUMBER_MARKERS.length) - 1
  const isNumber = listItem === 'number'
  const isBullet = listItem === 'bullet'

  return (
    <div {...sx([styles.listPrefixWrapper])} contentEditable={false}>
      <Text
        data-list-prefix=""
        as="div"
        trim={true}
        xstyle={[styles.listPrefix, isNumber && styles.numberPrefix]}
      >
        <span
          {...sx([
            isNumber && NUMBER_MARKERS[index],
            isBullet && markerStyles.bulletSpan,
            isBullet && BULLET_MARKERS[index % BULLET_MARKERS.length],
          ])}
        >
          <TextContainer />
        </span>
      </Text>
    </div>
  )
}

export function BlockActionsOuter(props: BoxProps) {
  return <Box {...props} xstyle={[styles.blockActionsOuter, props.xstyle]} />
}

export function BlockActionsInner(props: FlexProps) {
  return <Flex {...props} xstyle={[styles.blockActionsInner, props.xstyle]} />
}

export function TooltipBox(props: BoxProps) {
  return <Box {...props} xstyle={[styles.tooltipBox, props.xstyle]} />
}

export function TextFlex(props: FlexProps & {level?: number}) {
  const {level, xstyle, ...rest} = props
  return <Flex {...rest} xstyle={[styles.textFlex, level ? styles.indent(level) : null, xstyle]} />
}

export function ChangeIndicatorWrapper(props: ComponentProps<'div'> & {hasChanges: boolean}) {
  const {hasChanges, className, style, ...rest} = props
  return (
    <div
      {...rest}
      {...sx(
        [
          styles.changeIndicator,
          DEBUG && styles.changeIndicatorDebug,
          !hasChanges && styles.changeIndicatorHidden,
        ],
        className,
        style,
      )}
    />
  )
}

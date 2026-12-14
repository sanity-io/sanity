import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {
  Box,
  type BoxProps,
  Card,
  type CardProps,
  Flex,
  type FlexProps,
  useTheme_v2,
} from '../../../../../kit'
import {sx} from '../../../../../kit/sx'
import {DEBUG} from '../../../../changeIndicators/constants'

const ANY_STATE = ':is([data-markers], [data-warning], [data-invalid])'
const INVALID = ':is([data-invalid])'
const WARNING = ':is([data-warning]):not([data-invalid])'
const MARKERS = ':is([data-markers]):not([data-warning]):not([data-invalid])'
const PLAIN = ':not([data-focused]):not([data-selected]):not([data-warning]):not([data-invalid])'

const rootStyles = stylex.create({
  root: {
    '--block-object-border': {
      'default': 'var(--card-border-color)',
      ':is([data-focused])': 'var(--card-focus-ring-color)',
      '@media (hover: hover)': {
        default: null,
        [`:hover${PLAIN}`]: semantic['--sanity-color-input-default-hovered-border'],
        [`:hover${INVALID}`]: semantic['--sanity-color-input-invalid-hovered-border'],
        [`:hover${WARNING}`]: semantic['--sanity-color-ghost-caution-hovered-border'],
      },
    },
    'boxShadow': '0 0 0 1px var(--block-object-border)',
    'borderRadius': primitives['--sanity-radius-1'],
    'pointerEvents': 'all',
    'position': 'relative',
    '::after': {
      pointerEvents: 'none',
      content: {default: null, [ANY_STATE]: '""'},
      position: 'absolute',
      top: -4,
      bottom: -4,
      left: -4,
      right: -4,
      borderRadius: primitives['--sanity-radius-2'],
      backgroundColor: {
        default: null,
        [INVALID]: semantic['--sanity-color-input-invalid-enabled-bg'],
        [WARNING]: semantic['--sanity-color-ghost-caution-hovered-bg'],
        [MARKERS]: `light-dark(${primitives['--sanity-palette-purple-50']}, ${primitives['--sanity-palette-purple-950']})`,
      },
    },
  },
  blendLight: {'::after': {mixBlendMode: 'multiply'}},
  blendDark: {'::after': {mixBlendMode: 'screen'}},
  previewContainer: {
    display: 'block',
    position: 'relative',
    width: '100%',
    userSelect: 'none',
    pointerEvents: 'all',
  },
  changeIndicator: {
    position: 'absolute',
    width: primitives['--sanity-space-2'],
    right: 0,
    top: 0,
    bottom: 0,
    paddingLeft: primitives['--sanity-space-1'],
    paddingRight: primitives['--sanity-space-2'],
    userSelect: 'none',
    visibility: {'default': null, ':is([data-dragged] *)': 'hidden'},
  },
  changeIndicatorDebug: {
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'red',
  },
  changeIndicatorHidden: {
    display: 'none',
  },
  blockActionsOuter: {
    width: 25,
    position: 'relative',
    flexShrink: 0,
    userSelect: 'none',
    visibility: {'default': null, ':is([data-dragged] *)': 'hidden'},
  },
  blockActionsInner: {
    position: 'absolute',
    right: 0,
    visibility: {'default': null, ':is([data-dragged] *)': 'hidden'},
  },
  tooltipBox: {
    maxWidth: 250,
  },
})

export function Root(props: CardProps) {
  const {xstyle, ...rest} = props
  const dark = useTheme_v2().color._dark
  return (
    <Card
      {...rest}
      xstyle={[rootStyles.root, dark ? rootStyles.blendDark : rootStyles.blendLight, xstyle]}
    />
  )
}

export function PreviewContainer(props: FlexProps) {
  return <Flex {...props} xstyle={[rootStyles.previewContainer, props.xstyle]} />
}

export function ChangeIndicatorWrapper(props: ComponentProps<'div'> & {hasChanges: boolean}) {
  const {hasChanges, className, style, ...rest} = props
  return (
    <div
      {...rest}
      {...sx(
        [
          rootStyles.changeIndicator,
          DEBUG && rootStyles.changeIndicatorDebug,
          !hasChanges && rootStyles.changeIndicatorHidden,
        ],
        className,
        style,
      )}
    />
  )
}

export function BlockActionsOuter(props: BoxProps) {
  return <Box {...props} xstyle={[rootStyles.blockActionsOuter, props.xstyle]} />
}

export function BlockActionsInner(props: FlexProps) {
  return <Flex {...props} xstyle={[rootStyles.blockActionsInner, props.xstyle]} />
}

export function TooltipBox(props: BoxProps) {
  return <Box {...props} xstyle={[rootStyles.tooltipBox, props.xstyle]} />
}

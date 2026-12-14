import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {
  type ComponentPropsWithRef,
  createContext,
  type ElementType,
  type ReactNode,
  use,
  useMemo,
} from 'react'

import {disabledStyles, selectableStyles, selectedStyles, toneStyles} from './visionCardStyles'

/** The tones of a `VisionCard`. `neutral` renders like `default`, `inherit` keeps the ancestor's. */
export type VisionCardTone =
  | 'default'
  | 'transparent'
  | 'primary'
  | 'positive'
  | 'caution'
  | 'critical'
  | 'suggest'
  | 'neutral'
  | 'inherit'

type SurfaceTone = Exclude<VisionCardTone, 'neutral' | 'inherit'>
type SelectableTone = Exclude<SurfaceTone, 'transparent'>

const VisionCardToneContext = createContext<Exclude<VisionCardTone, 'inherit'>>('default')

/** The tone of the nearest `VisionCard`, `default` outside one */
export function useVisionCardTone(): Exclude<VisionCardTone, 'inherit'> {
  return use(VisionCardToneContext)
}

const styles = stylex.create({
  root: {
    boxSizing: 'border-box',
    backgroundColor: `var(--card-bg-color, ${semantic['--sanity-color-surface-default-bg']})`,
    color: `var(--card-fg-color, ${semantic['--sanity-color-surface-default-fg']})`,
  },
  button: {
    appearance: 'none',
    borderWidth: 0,
    font: 'inherit',
    margin: 0,
    textAlign: 'inherit',
    cursor: 'default',
  },
  borderTop: {
    borderTopColor: 'var(--card-border-color)',
    borderTopStyle: 'solid',
    borderTopWidth: 1,
  },
  borderRight: {
    borderRightColor: 'var(--card-border-color)',
    borderRightStyle: 'solid',
    borderRightWidth: 1,
  },
  borderBottom: {
    borderBottomColor: 'var(--card-border-color)',
    borderBottomStyle: 'solid',
    borderBottomWidth: 1,
  },
  borderLeft: {
    borderLeftColor: 'var(--card-border-color)',
    borderLeftStyle: 'solid',
    borderLeftWidth: 1,
  },
  borderTopOff: {borderTopWidth: 0},
  borderRightOff: {borderRightWidth: 0},
  borderBottomOff: {borderBottomWidth: 0},
  borderLeftOff: {borderLeftWidth: 0},
  overflowAuto: {overflow: 'auto'},
  overflowClip: {overflow: 'clip'},
  overflowHidden: {overflow: 'hidden'},
  overflowScroll: {overflow: 'scroll'},
  overflowVisible: {overflow: 'visible'},
  disabledCursor: {cursor: 'default'},
})

const radiusStyles = stylex.create({
  r0: {borderRadius: primitives['--sanity-radius-0']},
  r1: {borderRadius: primitives['--sanity-radius-1']},
  r2: {borderRadius: primitives['--sanity-radius-2']},
  r3: {borderRadius: primitives['--sanity-radius-3']},
  r4: {borderRadius: primitives['--sanity-radius-4']},
  r5: {borderRadius: primitives['--sanity-radius-5']},
  r6: {borderRadius: primitives['--sanity-radius-6']},
})

const paddingStyles = stylex.create({
  all0: {padding: primitives['--sanity-space-0']},
  all1: {padding: primitives['--sanity-space-1']},
  all2: {padding: primitives['--sanity-space-2']},
  all3: {padding: primitives['--sanity-space-3']},
  all4: {padding: primitives['--sanity-space-4']},
  all5: {padding: primitives['--sanity-space-5']},
  all6: {padding: primitives['--sanity-space-6']},
  x0: {paddingInline: primitives['--sanity-space-0']},
  x1: {paddingInline: primitives['--sanity-space-1']},
  x2: {paddingInline: primitives['--sanity-space-2']},
  x3: {paddingInline: primitives['--sanity-space-3']},
  x4: {paddingInline: primitives['--sanity-space-4']},
  x5: {paddingInline: primitives['--sanity-space-5']},
  x6: {paddingInline: primitives['--sanity-space-6']},
  y0: {paddingBlock: primitives['--sanity-space-0']},
  y1: {paddingBlock: primitives['--sanity-space-1']},
  y2: {paddingBlock: primitives['--sanity-space-2']},
  y3: {paddingBlock: primitives['--sanity-space-3']},
  y4: {paddingBlock: primitives['--sanity-space-4']},
  y5: {paddingBlock: primitives['--sanity-space-5']},
  y6: {paddingBlock: primitives['--sanity-space-6']},
})

const overflowStyles = {
  auto: styles.overflowAuto,
  clip: styles.overflowClip,
  hidden: styles.overflowHidden,
  scroll: styles.overflowScroll,
  visible: styles.overflowVisible,
}

/** A theme space or radius index, 0 to 6 */
type Step = 0 | 1 | 2 | 3 | 4 | 5 | 6

const RADIUS = [
  radiusStyles.r0,
  radiusStyles.r1,
  radiusStyles.r2,
  radiusStyles.r3,
  radiusStyles.r4,
  radiusStyles.r5,
  radiusStyles.r6,
]

const PADDING = {
  all: [
    paddingStyles.all0,
    paddingStyles.all1,
    paddingStyles.all2,
    paddingStyles.all3,
    paddingStyles.all4,
    paddingStyles.all5,
    paddingStyles.all6,
  ],
  x: [
    paddingStyles.x0,
    paddingStyles.x1,
    paddingStyles.x2,
    paddingStyles.x3,
    paddingStyles.x4,
    paddingStyles.x5,
    paddingStyles.x6,
  ],
  y: [
    paddingStyles.y0,
    paddingStyles.y1,
    paddingStyles.y2,
    paddingStyles.y3,
    paddingStyles.y4,
    paddingStyles.y5,
    paddingStyles.y6,
  ],
}

interface VisionCardOwnProps {
  /** The colours of the card, which reach every descendant as the `--card-*` custom properties */
  tone?: VisionCardTone
  /** A 1px border on every side, in the card's border colour */
  border?: boolean
  borderTop?: boolean
  borderRight?: boolean
  borderBottom?: boolean
  borderLeft?: boolean
  /** A theme radius index, 0 to 6 */
  radius?: Step
  /** A theme space index, 0 to 6 */
  padding?: Step
  paddingX?: Step
  paddingY?: Step
  as?: ElementType
  selected?: boolean
  disabled?: boolean
  overflow?: keyof typeof overflowStyles
  /** StyleX styles, applied after every style of the card itself */
  xstyle?: stylex.StyleXStyles
  children?: ReactNode
}

export type VisionCardProps<T extends ElementType = 'div'> = VisionCardOwnProps & {
  as?: T
} & Omit<ComponentPropsWithRef<T>, keyof VisionCardOwnProps>

function joinClassNames(...names: (string | undefined)[]): string | undefined {
  const joined = names.filter(Boolean).join(' ')
  return joined || undefined
}

/**
 * The tone surface of Vision: it paints the colours of its `tone`, and exposes them to every
 * descendant as `--card-bg-color`, `--card-muted-bg-color`, `--card-fg-color`,
 * `--card-muted-fg-color`, `--card-border-color`, `--card-icon-color`, `--card-link-color`,
 * `--card-accent-fg-color`, `--card-code-bg-color`, `--card-code-fg-color`, `--card-backdrop-color`
 * and `--card-focus-ring-color`. A card rendered `as` a `button` is interactive: it takes the
 * hovered and pressed colours of the theme's selectable tokens.
 */
export function VisionCard<T extends ElementType = 'div'>(props: VisionCardProps<T>) {
  const {
    as: asProp,
    border,
    borderBottom,
    borderLeft,
    borderRight,
    borderTop,
    className,
    disabled = false,
    overflow,
    padding,
    paddingX,
    paddingY,
    radius,
    selected = false,
    style,
    tone: toneProp = 'default',
    xstyle,
    ...rest
  } = props

  const Component: ElementType = asProp ?? 'div'
  const isButton = asProp === 'button'
  const interactive = isButton || (asProp !== undefined && typeof asProp !== 'string')

  const inherited = useVisionCardTone()
  const tone = toneProp === 'inherit' ? inherited : toneProp
  // `neutral` renders like `default`
  const surfaceTone: SurfaceTone = tone === 'neutral' ? 'default' : tone
  const selectableTone: SelectableTone = surfaceTone === 'transparent' ? 'default' : surfaceTone
  const contextValue = useMemo(() => tone, [tone])

  const sx = stylex.props(
    styles.root,
    toneProp !== 'inherit' && toneStyles[surfaceTone],
    interactive && selectableStyles[selectableTone],
    selected && selectedStyles[selectableTone],
    disabled && disabledStyles[selectableTone],
    isButton && styles.button,
    disabled && styles.disabledCursor,
    border && [styles.borderTop, styles.borderRight, styles.borderBottom, styles.borderLeft],
    borderTop !== undefined && (borderTop ? styles.borderTop : border && styles.borderTopOff),
    borderRight !== undefined &&
      (borderRight ? styles.borderRight : border && styles.borderRightOff),
    borderBottom !== undefined &&
      (borderBottom ? styles.borderBottom : border && styles.borderBottomOff),
    borderLeft !== undefined && (borderLeft ? styles.borderLeft : border && styles.borderLeftOff),
    radius !== undefined && RADIUS[radius],
    padding !== undefined && PADDING.all[padding],
    paddingX !== undefined && PADDING.x[paddingX],
    paddingY !== undefined && PADDING.y[paddingY],
    overflow && overflowStyles[overflow],
    xstyle,
  )

  const stateProps: Record<string, unknown> = {}
  if (disabled) {
    if (isButton) {
      stateProps['disabled'] = true
    } else {
      stateProps['aria-disabled'] = true
      stateProps['data-disabled'] = ''
    }
  }

  return (
    <VisionCardToneContext value={contextValue}>
      <Component
        data-as={typeof asProp === 'string' ? asProp : undefined}
        data-ui="Card"
        data-tone={tone}
        {...rest}
        {...stateProps}
        data-selected={selected ? '' : undefined}
        className={joinClassNames(sx.className, className)}
        style={{...sx.style, ...style}}
      />
    </VisionCardToneContext>
  )
}

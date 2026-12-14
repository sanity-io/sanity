import {Theme} from '@astryxdesign/core/theme'
import {sanityTheme} from '@repo/eval-sanity-theme/astryx/sanity.theme.ts'
import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentPropsWithRef, type ElementType, useMemo} from 'react'

import {resolveCardLayout} from './cardLayout'
import {
  disabledStyles,
  pressedStyles,
  selectableStyles,
  selectedStyles,
  toneStyles,
} from './cardStyles'
import {
  type ColorLayerGroup,
  getColorLayers,
  isInteractiveElement,
  resolveTone,
  type StudioCardScheme,
  type StudioCardTone,
  StudioCardToneContext,
  useStudioCardTone,
} from './cardTone'
import {type Responsive} from './responsive'

const colorStyles = {
  surface: toneStyles,
  selectable: selectableStyles,
  pressed: pressedStyles,
  selected: selectedStyles,
  disabled: disabledStyles,
} satisfies Record<ColorLayerGroup, Record<string, unknown>>

const styles = stylex.create({
  root: {
    // Reset per card: custom properties inherit, and a nested card must not draw its parent's shadow
    '--card-elevation': '0 0 #0000',
    'boxSizing': 'border-box',
    'backgroundColor': `var(--card-bg-color, ${semantic['--sanity-color-surface-default-bg']})`,
    'color': `var(--card-fg-color, ${semantic['--sanity-color-surface-default-fg']})`,
  },
  muted: {
    backgroundColor: `var(--card-muted-bg-color, ${semantic['--sanity-color-surface-default-muted-bg']})`,
  },
  button: {
    appearance: 'none',
    borderWidth: 0,
    font: 'inherit',
    margin: 0,
    textAlign: 'inherit',
    cursor: 'default',
  },
  link: {
    cursor: 'pointer',
    textDecoration: 'none',
  },
  disabledCursor: {
    cursor: 'default',
  },
  schemeLight: {colorScheme: 'light'},
  schemeDark: {colorScheme: 'dark'},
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
  focusRing: {
    boxShadow: {
      'default': null,
      ':focus-visible': `inset 0 0 0 ${semantic['--sanity-focus-ring-width']} var(--card-focus-ring-color), inset 0 0 0 1px var(--card-border-color), var(--card-elevation)`,
    },
    outline: 'none',
  },
  overflowAuto: {overflow: 'auto'},
  overflowClip: {overflow: 'clip'},
  overflowHidden: {overflow: 'hidden'},
  overflowScroll: {overflow: 'scroll'},
  overflowVisible: {overflow: 'visible'},
})

const overflowStyles = {
  auto: styles.overflowAuto,
  clip: styles.overflowClip,
  hidden: styles.overflowHidden,
  scroll: styles.overflowScroll,
  visible: styles.overflowVisible,
}

/**
 * The props every `StudioCard` has, besides the attributes of the element it renders.
 *
 * @internal
 */
export interface StudioCardOwnProps {
  /**
   * The colours of the card. They also reach every descendant, as the custom properties listed on
   * {@link StudioCard}. `neutral` renders like `default`, `inherit` keeps the nearest ancestor
   * card's colours.
   *
   * @defaultValue `'default'`
   */
  tone?: StudioCardTone
  /** Draws a 1px border on every side, in the card's border colour. */
  border?: boolean
  /** Draws a 1px border on the top side. Wins over `border` for that side. */
  borderTop?: boolean
  /** Draws a 1px border on the right side. Wins over `border` for that side. */
  borderRight?: boolean
  /** Draws a 1px border on the bottom side. Wins over `border` for that side. */
  borderBottom?: boolean
  /** Draws a 1px border on the left side. Wins over `border` for that side. */
  borderLeft?: boolean
  /** Corner radius, as a v4 radius index (0 to 6), or an array with one entry per breakpoint. */
  radius?: Responsive<number>
  /** Elevation, as a v4 shadow index (1 to 5, 0 for none), or an array with one entry per breakpoint. */
  shadow?: Responsive<number>
  /** Padding on every side, as a v4 space index (0 to 9), or an array with one entry per breakpoint. */
  padding?: Responsive<number>
  /** Padding left and right. Wins over `padding`. */
  paddingX?: Responsive<number>
  /** Padding top and bottom. Wins over `padding`. */
  paddingY?: Responsive<number>
  /** Padding top. Wins over `paddingY` and `padding`. */
  paddingTop?: Responsive<number>
  /** Padding right. Wins over `paddingX` and `padding`. */
  paddingRight?: Responsive<number>
  /** Padding bottom. Wins over `paddingY` and `padding`. */
  paddingBottom?: Responsive<number>
  /** Padding left. Wins over `paddingX` and `padding`. */
  paddingLeft?: Responsive<number>
  /** The element or component to render. */
  as?: ElementType
  /** Marks the card as selected: sets `data-selected` and the selected colours. */
  selected?: boolean
  /** Marks the card as pressed: sets `data-pressed` and the pressed colours. */
  pressed?: boolean
  /**
   * Dims the card to its disabled colours. A `button` also gets the native `disabled` attribute,
   * every other element `aria-disabled` and `data-disabled`.
   */
  disabled?: boolean
  /** Uses the muted background (`--card-muted-bg-color`) instead of the regular one. */
  muted?: boolean
  /** Draws a focus ring inside the card while it has keyboard focus. Replaces v4's `__unstable_focusRing`. */
  focusRing?: boolean
  /**
   * Renders the card and everything in it in the other colour scheme than the rest of the page, by
   * nesting an Astryx `Theme` around it. Descendants inherit the scheme.
   */
  scheme?: StudioCardScheme
  /** How the card handles content that does not fit. */
  overflow?: 'auto' | 'clip' | 'hidden' | 'scroll' | 'visible'
  /** StyleX styles, applied after every style of the card itself. */
  xstyle?: stylex.StyleXStyles
}

/** @internal */
export type StudioCardProps<T extends ElementType = 'div'> = StudioCardOwnProps & {
  as?: T
} & Omit<ComponentPropsWithRef<T>, keyof StudioCardOwnProps>

/**
 * The tone surface of the Studio: the replacement for the `@sanity/ui` v4 `Card`.
 *
 * It paints the colours of its `tone` and exposes them to every descendant as CSS custom
 * properties, so ported children can keep reading the colours of the card they sit in:
 *
 * - `--card-bg-color`, `--card-muted-bg-color`: background, and its muted variant
 * - `--card-fg-color`, `--card-muted-fg-color` (also `--card-fg-muted-color`): text
 * - `--card-border-color`, `--card-icon-color`, `--card-focus-ring-color`
 * - `--card-link-color` (also `--card-link-fg-color`), `--card-accent-fg-color`
 * - `--card-code-bg-color`, `--card-code-fg-color`, `--card-backdrop-color`
 *
 * They come from the `--sanity-color-surface-<tone>-*` theme tokens, and from the
 * `--sanity-color-selectable-<tone>-<state>-*` ones while the card is interactive (`as` is
 * `button`, `a` or a component) or `selected`, `pressed` or `disabled`. Badge and shadow colours of
 * v4 (`--card-badge-*`, `--card-shadow-*`) are not exposed: read `--sanity-color-badge-*` and
 * `--sanity-elevation-*` instead.
 *
 * Sets `data-ui="Card"`, `data-tone` (the effective tone), `data-scheme` (when forced), `data-as`,
 * `data-selected` and `data-pressed`, like v4. It carries no layout props: lay it out with an
 * Astryx stack or `xstyle`.
 *
 * @internal
 */
export function StudioCard<T extends ElementType = 'div'>(props: StudioCardProps<T>) {
  const {
    as: asProp,
    border,
    borderBottom,
    borderLeft,
    borderRight,
    borderTop,
    className,
    disabled = false,
    focusRing = false,
    muted = false,
    overflow,
    padding,
    paddingBottom,
    paddingLeft,
    paddingRight,
    paddingTop,
    paddingX,
    paddingY,
    pressed = false,
    radius,
    scheme: schemeProp,
    selected = false,
    shadow,
    style,
    tone: toneProp = 'default',
    xstyle,
    ...rest
  } = props

  const Component: ElementType = asProp ?? 'div'
  const asString = typeof Component === 'string' ? Component : undefined
  const interactive = isInteractiveElement(asProp)

  const inherited = useStudioCardTone()
  const tone = resolveTone(toneProp, inherited.tone)
  const scheme = schemeProp ?? inherited.scheme

  const contextValue = useMemo(() => ({tone, scheme}), [tone, scheme])

  const colorLayers = getColorLayers({
    tone: toneProp,
    resolvedTone: tone,
    interactive,
    selected,
    pressed,
    disabled,
  })
  const layout = resolveCardLayout({
    padding,
    paddingX,
    paddingY,
    paddingTop,
    paddingRight,
    paddingBottom,
    paddingLeft,
    radius,
    shadow,
  })

  const sx = stylex.props(
    styles.root,
    muted && styles.muted,
    colorLayers.map(({group, tone: layerTone}) => Reflect.get(colorStyles[group], layerTone)),
    asString === 'button' && styles.button,
    asString === 'a' && styles.link,
    disabled && styles.disabledCursor,
    scheme && (scheme === 'dark' ? styles.schemeDark : styles.schemeLight),
    border && [styles.borderTop, styles.borderRight, styles.borderBottom, styles.borderLeft],
    borderTop !== undefined && (borderTop ? styles.borderTop : border && styles.borderTopOff),
    borderRight !== undefined &&
      (borderRight ? styles.borderRight : border && styles.borderRightOff),
    borderBottom !== undefined &&
      (borderBottom ? styles.borderBottom : border && styles.borderBottomOff),
    borderLeft !== undefined && (borderLeft ? styles.borderLeft : border && styles.borderLeftOff),
    layout.styles,
    focusRing && styles.focusRing,
    overflow && overflowStyles[overflow],
    xstyle,
  )

  const stateProps: Record<string, unknown> = {}
  if (disabled) {
    if (asString === 'button') {
      stateProps['disabled'] = true
    } else if (asString === undefined && interactive) {
      // A component may render a link or another non-button element, which ignores `disabled`
      stateProps['disabled'] = true
      stateProps['aria-disabled'] = true
      stateProps['data-disabled'] = ''
    } else {
      stateProps['aria-disabled'] = true
      stateProps['data-disabled'] = ''
    }
  }

  const element = (
    <Component
      data-as={asString}
      data-scheme={scheme}
      data-ui="Card"
      data-tone={tone}
      {...rest}
      {...stateProps}
      data-pressed={pressed ? '' : undefined}
      data-selected={selected ? '' : undefined}
      className={joinClassNames(sx.className, className)}
      style={{...sx.style, ...layout.vars, ...style}}
    />
  )

  return (
    <StudioCardToneContext value={contextValue}>
      {schemeProp ? (
        <Theme theme={sanityTheme} mode={schemeProp}>
          {element}
        </Theme>
      ) : (
        element
      )}
    </StudioCardToneContext>
  )
}

function joinClassNames(...names: (string | undefined)[]): string | undefined {
  const joined = names.filter(Boolean).join(' ')
  return joined || undefined
}

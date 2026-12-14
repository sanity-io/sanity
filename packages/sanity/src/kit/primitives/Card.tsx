import * as stylex from '@stylexjs/stylex'
import {type ElementType, type ReactNode, use} from 'react'
import {KitCardToneContext} from 'sanity/_singletons'

import {toStateTone} from './context'
import {baseStyles, type LayoutProps} from './layout'
import {layoutElement} from './layoutElement'
import {type StyleXArg} from './responsive'
import {cardDisabled, cardInteractive, cardPressed, cardSelected, cardTone} from './tones.styles'
import {
  type CardTone,
  type ColorScheme,
  type KitOwnProps,
  type KitProps,
  type StateTone,
} from './types'

const styles = stylex.create({
  card: {
    backgroundColor: 'var(--card-bg-color)',
    color: 'var(--card-fg-color)',
  },
  muted: {backgroundColor: 'var(--card-muted-bg-color)'},
  checkered: {
    backgroundImage:
      'repeating-conic-gradient(var(--card-hairline-soft-color) 0% 25%, transparent 0% 50%)',
    backgroundSize: '11px 11px',
  },
  interactive: {
    appearance: 'none',
    borderStyle: 'none',
    font: 'inherit',
    textAlign: 'inherit',
    textDecoration: 'none',
    cursor: 'pointer',
  },
  disabled: {cursor: 'default'},
  // v4 makes a button card as wide as the space it has, not as wide as its content
  buttonFill: {
    width: stylex.firstThatWorks('stretch', '-webkit-fill-available', '-moz-available'),
  },
  light: {colorScheme: 'light'},
  dark: {colorScheme: 'dark'},
})

export interface CardOwnProps extends LayoutProps, KitOwnProps {
  __unstable_checkered?: boolean
  /** Shows the focus ring on `:focus` */
  __unstable_focusRing?: boolean
  disabled?: boolean
  muted?: boolean
  pressed?: boolean
  /** Forces the colour scheme of the card and everything in it, whatever the studio's */
  scheme?: ColorScheme
  selected?: boolean
  tone?: CardTone
}

export type CardProps<E extends ElementType = 'div'> = KitProps<CardOwnProps, E>

const FORM_TAGS: ReadonlySet<string> = new Set([
  'button',
  'fieldset',
  'input',
  'select',
  'textarea',
])

function isInteractive(as: ElementType | undefined): boolean {
  return as === undefined ? false : typeof as !== 'string' || as === 'button' || as === 'a'
}

/**
 * A surface that sets the colours of its tone as `--card-*` custom properties, so the text and
 * icons in it (and any CSS that reads `var(--card-fg-color)`) follow. `tone="inherit"` (the
 * default) keeps the colours of the card above. As a button or link it also reacts to hover, press
 * and `selected`, in the colours of the tone's selectable states.
 * @internal
 */
export function Card<E extends ElementType = 'div'>(props: CardProps<E>) {
  const {
    tone = 'inherit',
    scheme,
    selected,
    pressed,
    disabled,
    muted,
    __unstable_checkered: checkered,
    __unstable_focusRing: focusRing,
    as,
    children,
    ...rest
  } = props as CardOwnProps & {as?: ElementType; children?: ReactNode} & Record<string, unknown>

  const inherited = use(KitCardToneContext)
  const stateTone = toInteractiveTone(toStateTone(tone, inherited))
  const interactive = isInteractive(as)
  const nativeDisabled = typeof as === 'string' && FORM_TAGS.has(as)
  // As in v4, the selected and pressed colours apply to a button or link that isn't disabled,
  // whether it says so by its tag or by an explicit `data-as`
  const dataAs = rest['data-as'] ?? (typeof as === 'string' ? as : undefined)
  const selectable = (dataAs === 'button' || dataAs === 'a') && !disabled

  const card: StyleXArg[] = [baseStyles.minSize, styles.card]
  if (as === 'button') card.push(styles.buttonFill)
  if (tone !== 'inherit') card.push(cardTone[tone === 'neutral' ? 'default' : tone])
  if (scheme) card.push(styles[scheme])
  if (muted) card.push(styles.muted)
  if (checkered) card.push(styles.checkered)
  if (interactive) {
    card.push(styles.interactive)
    if (!disabled) card.push(cardInteractive[stateTone])
  }
  if (selected && selectable) card.push(cardSelected[stateTone])
  if (pressed && selectable) card.push(cardPressed[stateTone])
  if (disabled) card.push(styles.disabled, cardDisabled[stateTone])
  if (focusRing) card.push(baseStyles.shadowLayers, baseStyles.focusRing)

  const element = layoutElement('Card', 'div', card, {
    'as': as,
    'data-as': typeof as === 'string' ? as : undefined,
    'data-scheme': scheme,
    'data-tone': tone === 'inherit' ? undefined : tone,
    'data-selected': selected ? '' : undefined,
    'data-pressed': pressed ? '' : undefined,
    'data-disabled': disabled && !nativeDisabled ? '' : undefined,
    'disabled': disabled && nativeDisabled ? true : undefined,
    children,
    ...rest,
  })

  return tone === 'inherit' ? (
    element
  ) : (
    <KitCardToneContext value={stateTone}>{element}</KitCardToneContext>
  )
}

function toInteractiveTone(tone: StateTone): Exclude<StateTone, 'neutral'> {
  return tone === 'neutral' ? 'default' : tone
}

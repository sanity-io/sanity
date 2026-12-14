import {Box, type LayoutProps, PressArea} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentPropsWithRef, type CSSProperties, type ElementType} from 'react'

import {type CardTone, toneClassName} from '../tones/tones'
import {selectableCard} from './SelectableCard.css'

type SelectableCardDisplay =
  | 'block'
  | 'inline-block'
  | 'none'
  | 'flex'
  | 'inline-flex'
  | 'grid'
  | 'inline-grid'

/** @internal */
export type SelectableCardProps = Omit<LayoutProps, 'tone'> &
  Omit<ComponentPropsWithRef<'button'>, keyof LayoutProps | 'type'> & {
    /**
     * The element or component to render: `button` (the default), `a`, or a link component.
     */
    as?: ElementType
    display?: SelectableCardDisplay
    /**
     * The v4 shorthand for a growing, shrinking flex child with a zero basis. Use `flexGrow`,
     * `flexShrink` and `flexBasis` instead.
     */
    flex?: number
    href?: string
    muted?: boolean
    pressed?: boolean
    rel?: string
    selected?: boolean
    target?: string
    /**
     * The tone of the surface. `inherit` keeps the tone around the card, and paints the states
     * like the default tone.
     */
    tone?: CardTone | 'inherit'
    type?: 'button' | 'submit' | 'reset'
    /**
     * Draws the v4 focus ring, an inset 1px ring, in place of the browser outline on keyboard
     * focus.
     */
    __unstable_focusRing?: boolean
  } & {[dataAttribute: `data-${string}`]: string | boolean | undefined}

/** Renders the element `as` asks for in `PressArea`, which `Box` takes as its component. */
function Press({pressAs, ...props}: ComponentPropsWithRef<'button'> & {pressAs?: ElementType}) {
  return <PressArea {...props} as={pressAs as 'button'} />
}

/**
 * The tone whose selectable colours paint the card's states. `@sanity/ui` 5 has no tone for
 * `transparent` or `neutral`, and `inherit` cannot read the tone around it.
 */
function selectableTone(tone: SelectableCardProps['tone']) {
  switch (tone) {
    case 'primary':
    case 'positive':
    case 'caution':
    case 'critical':
    case 'suggest':
      return tone
    default:
      return 'default'
  }
}

/**
 * An interactive surface: the replacement for `@sanity/ui` 4's `Card` with `as="button"`,
 * `as="a"` or a link component, and for a card that takes `onClick`, `selected` or `pressed`.
 * It renders a native `button` or `a`, painted in `tone` with the studio's selectable colours
 * for hover, pressed, selected and disabled, and sets the `--card-*` custom properties its
 * children read to the colours of the current state.
 *
 * @internal
 */
export function SelectableCard({
  as,
  className,
  display,
  flex,
  muted,
  pressed,
  selected,
  style,
  tone = 'default',
  width,
  __unstable_focusRing,
  ...props
}: SelectableCardProps) {
  const fixedWidth = Array.isArray(width) ? width[0] : width

  return (
    <Box
      data-ui="SelectableCard"
      data-as={typeof as === 'string' ? as : as ? undefined : 'button'}
      {...(flex === undefined ? undefined : {flexBasis: '0%', flexGrow: flex, flexShrink: 1})}
      {...(props as object)}
      as={Press}
      className={clsx(
        selectableCard,
        tone !== 'inherit' && toneClassName(tone === 'neutral' ? 'default' : tone),
        className,
      )}
      data-display={display}
      data-focus-ring={__unstable_focusRing ? '' : undefined}
      data-muted={muted ? '' : undefined}
      data-pressed={pressed ? '' : undefined}
      data-selected={selected ? '' : undefined}
      data-tone={selectableTone(tone)}
      pressAs={as}
      style={
        {
          ...(fixedWidth === undefined ? undefined : {'--selectable-card-width': fixedWidth}),
          ...style,
        } as CSSProperties
      }
    />
  )
}

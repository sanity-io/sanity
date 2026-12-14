import {clsx} from 'clsx'
import {type ElementType, use} from 'react'
import {KitThemeContext} from 'sanity/_singletons'

import {type BorderProps, boxDefs, resolveProps, type Responsive} from '../../props'
import {DEFAULT_KIT_THEME, getKitTheme} from '../../theme/kitTheme'
import {
  interactiveTone,
  schemeVars,
  scheme as schemeClass,
  tone as toneClass,
} from '../../theme/tones.css'
import {type KitScheme, type KitTone} from '../../theme/types'
import {box} from '../Box/Box.css'
import {type BoxDisplay, type BoxOwnProps, type Polymorphic} from '../types'
import {button, card, checkered, focusRing, mutedSurface, surface} from './Card.css'

/** @internal */
export type CardTone = KitTone | 'inherit'

/** @internal */
export type CardProps<T extends ElementType = 'div'> = Polymorphic<
  T,
  BoxOwnProps &
    BorderProps & {
      as?: T
      display?: Responsive<BoxDisplay>
      /** The colours of the Card and of everything below it; `inherit` keeps the tone above */
      tone?: CardTone
      /** Flips the colour scheme for the Card and everything below it */
      scheme?: KitScheme
      /** Paints the Card with the muted background */
      muted?: boolean
      /** The state of a `button` or `a` Card; `data-pressed` */
      pressed?: boolean
      /** The state of a `button` or `a` Card; `data-selected` */
      selected?: boolean
      disabled?: boolean
      /**
       * Do not use in production.
       * @beta
       */
      __unstable_checkered?: boolean
      /**
       * Do not use in production.
       * @beta
       */
      __unstable_focusRing?: boolean
    }
>

/**
 * A `Box` with a background and a foreground colour. Everything inside inherits the colours as
 * the `--card-*` custom properties. A Card rendered `as` a `button` or an `a` also has hovered,
 * pressed, selected and disabled colours, and, with `__unstable_focusRing`, a focus ring.
 * @internal
 */
export function Card<T extends ElementType = 'div'>(props: CardProps<T>) {
  const {
    __unstable_checkered: isCheckered = false,
    __unstable_focusRing: hasFocusRing = false,
    as: asProp,
    children,
    display = 'block',
    muted = false,
    pressed,
    radius = 0,
    ref,
    scheme: schemeProp,
    selected,
    tone: toneProp = 'default',
    ...other
  } = props
  const parent = use(KitThemeContext) ?? DEFAULT_KIT_THEME
  const tone: KitTone = toneProp === 'inherit' ? parent.tone : toneProp
  const scheme = schemeProp ?? parent.scheme
  const Component: ElementType = asProp ?? 'div'
  const as = typeof asProp === 'string' ? asProp : undefined
  const isInteractive = as === 'button' || as === 'a'
  const resolved = resolveProps({display, radius, ...other}, boxDefs)

  return (
    <KitThemeContext.Provider value={getKitTheme(scheme, tone)}>
      <Component
        data-as={as}
        // Only a flipped scheme renders `data-scheme`: the theme preset answers the attribute by
        // re-declaring every semantic token on the element, which an inherited scheme doesn't need
        data-scheme={scheme === parent.scheme ? undefined : scheme}
        data-ui="Card"
        data-tone={tone}
        {...resolved.rest}
        data-checkered={isCheckered ? '' : undefined}
        data-pressed={pressed ? '' : undefined}
        data-selected={selected ? '' : undefined}
        ref={ref}
        className={clsx(
          box,
          card,
          muted ? mutedSurface : surface,
          toneClass[tone],
          schemeClass[scheme],
          scheme !== parent.scheme && schemeVars,
          isCheckered && checkered,
          isInteractive && [button, interactiveTone[tone], hasFocusRing && focusRing],
          resolved.className,
        )}
        style={resolved.style}
      >
        {children}
      </Component>
    </KitThemeContext.Provider>
  )
}

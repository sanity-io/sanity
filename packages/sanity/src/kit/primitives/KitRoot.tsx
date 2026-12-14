import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {useEffect, useMemo, type CSSProperties, type ReactNode} from 'react'
import {KitCardToneContext, KitRootContext} from 'sanity/_singletons'

import {sx} from '../sx'
import {toStateTone} from './context'
import {cardConstants, cardTone} from './tones.styles'
import {type CardTone, type ColorScheme, type KitOwnProps} from './types'

const styles = stylex.create({
  root: {
    'boxSizing': 'border-box',
    'backgroundColor': 'var(--card-bg-color)',
    'color': 'var(--card-fg-color)',
    'fontFamily': primitives['--sanity-font-family-sans'],
    'fontSize': primitives['--sanity-font-text-2-font-size'],
    'lineHeight': primitives['--sanity-font-text-2-line-height'],
    'WebkitFontSmoothing': 'antialiased',
    'MozOsxFontSmoothing': 'grayscale',
    // The `stretch` height for values that go through a custom property, which has no fallback
    // list: Firefox has no `stretch` yet, and WebKit takes the prefixed keyword as `100%`
    '--kit-stretch': {
      'default': 'stretch',
      '@supports not (height: stretch)': '-webkit-fill-available',
    },
  },
  light: {colorScheme: 'light'},
  dark: {colorScheme: 'dark'},
})

export interface KitRootProps extends KitOwnProps {
  children?: ReactNode
  className?: string
  style?: CSSProperties
  /** The colour scheme of the studio. The system's when omitted */
  scheme?: ColorScheme
  /** The tone of the studio's background. `default` when omitted */
  tone?: CardTone
  /**
   * Also sets `color-scheme` on `<html>`, so the page around the root (its scrollbars and the
   * background under a short page) follows `scheme`. On by default.
   */
  syncDocument?: boolean
}

/**
 * The root of the studio's UI. It sets what every other kit component reads: the `--card-*`
 * custom properties of the default tone and the ones every tone shares (focus ring, shadows,
 * badge colours, the code font), the base font and colours, and the colour scheme of the theme's
 * `light-dark()` colours. It also loads the theme's fonts.
 * @internal
 */
export function KitRoot(props: KitRootProps) {
  const {
    children,
    className,
    style,
    scheme,
    tone = 'default',
    syncDocument = true,
    xstyle,
    ...rest
  } = props

  useEffect(() => {
    if (!scheme || !syncDocument) return undefined
    const root = document.documentElement
    const previous = root.style.colorScheme
    root.style.colorScheme = scheme
    return () => {
      root.style.colorScheme = previous
    }
  }, [scheme, syncDocument])

  const value = useMemo(
    () => ({version: 0 as const, scheme: scheme ?? 'light', ownScheme: scheme, tone}),
    [scheme, tone],
  )
  const toneStyle = tone === 'inherit' ? undefined : cardTone[tone === 'neutral' ? 'default' : tone]

  return (
    <KitRootContext value={value}>
      <KitCardToneContext value={toStateTone(tone, 'default')}>
        <div
          data-ui="KitRoot"
          data-scheme={scheme}
          {...rest}
          {...sx(
            [styles.root, cardConstants.root, toneStyle, scheme && styles[scheme], xstyle],
            className,
            style,
          )}
        >
          {children}
        </div>
      </KitCardToneContext>
    </KitRootContext>
  )
}

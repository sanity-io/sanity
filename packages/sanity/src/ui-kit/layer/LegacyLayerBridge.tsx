import {LayerProvider as LegacyLayerProvider} from '@sanity/ui'
import {type ReactNode, use} from 'react'
import {ThemeContext} from 'styled-components'

/**
 * Transitional, until the `@sanity/ui` v4 providers leave the studio root: gives what is below a
 * kit layer the same layer in v4, with the same offset, so that a v4 `useLayer()` or `Popover` in a
 * pane, a dialog or a menu of the kit (a custom input of a plugin, say) stacks above it instead of
 * at the z-index of the v4 root. It adds no layer where there is no v4 `ThemeProvider` above, which
 * v4's `LayerProvider` cannot render without.
 *
 * It only carries the z-index and the level: a v4 layer opened inside a kit layer is not one of the
 * layers the kit counts to find its top layer, so Escape still reaches the kit layer first.
 */
export function LegacyLayerBridge(props: {
  children?: ReactNode
  zOffset: number | number[]
}): React.JSX.Element {
  const {children, zOffset} = props
  const hasLegacyTheme = Boolean(use(ThemeContext))

  if (!hasLegacyTheme) return <>{children}</>

  return <LegacyLayerProvider zOffset={zOffset}>{children}</LegacyLayerProvider>
}

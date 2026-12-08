import {type ReactNode, useContext} from 'react'
import {GlobalReleasesMenuFooterContext, PerspectiveNavExtensionContext} from 'sanity/_singletons'

/**
 * The stock parts of the navbar's global perspective, given to `PerspectiveNavExtension.render`.
 * @internal
 */
export interface GlobalPerspectiveNavParts {
  /** The variants filters, or `null` when variants are not enabled. */
  variants: ReactNode
  /** The releases picker (the state control). */
  releases: ReactNode
  /** The same parts in the stock order, as the navbar draws them without an extension. */
  stock: ReactNode
  /** Where the pickers are drawn: the navbar, or the mobile nav drawer (where `fullWidth` is set). */
  placement: 'navbar' | 'drawer'
}

/**
 * An extension point on the navbar's global perspective: the variants filters and the releases
 * picker. A host can draw its own controls in their place (wrapping, reordering or leaving out the
 * stock parts) and add rows at the foot of the releases menu.
 *
 * It is a value, not a hook: the host computes it with its own hooks and provides it. With no
 * provider, or a value of `undefined`, the navbar is unchanged.
 *
 * @internal
 */
export interface PerspectiveNavExtension {
  /**
   * Draws the global perspective in place of the stock pickers. Return `parts.stock` to keep
   * them, or `null` to draw nothing here.
   */
  render?: (parts: GlobalPerspectiveNavParts) => ReactNode
  /** Menu items drawn last in the releases menu's pinned footer, after Create release. */
  releasesMenuFooter?: ReactNode
}

/**
 * Provides what extends the navbar's global perspective (`undefined` changes nothing).
 * @internal
 */
export const PerspectiveNavExtensionProvider = PerspectiveNavExtensionContext.Provider

/** @internal */
export function usePerspectiveNavExtension(): PerspectiveNavExtension | undefined {
  return useContext(PerspectiveNavExtensionContext)
}

/**
 * What the navbar draws for its global perspective: the extension's `render`, or the stock parts.
 * @internal
 */
export function resolveGlobalPerspective(
  extension: PerspectiveNavExtension | undefined,
  parts: GlobalPerspectiveNavParts,
): ReactNode {
  return extension?.render ? extension.render(parts) : parts.stock
}

/** @internal See `GlobalReleasesMenuFooterContext`. */
export {GlobalReleasesMenuFooterContext}

import {BoundaryElementProvider} from '@sanity/ui'

import {
  GlobalReleasesMenuFooterContext,
  resolveGlobalPerspective,
  usePerspectiveNavExtension,
} from './PerspectiveNavExtension'
import {ReleasesNav} from './releases/ReleasesNav'

/**
 * The global perspective picker: the releases picker. Renders a fragment, so the parent lays it
 * out.
 *
 * The navbar has no variant picker. A document's variant is picked in its own header, where the
 * navbar's picker repeated the same choice in a second place. `VariantsStudioNavbarLayout` is
 * kept, unused, so the navbar picker can come back by rendering it here again.
 *
 * The pickers' menus measure against the page. The chips clip their own hover fill
 * (`overflow: hidden`), and without a boundary element the menus' size middleware measures
 * against the chip's clipping ancestors instead, which sizes them to the 33px chip: they open
 * empty. This covers both the navbar and the mobile nav drawer.
 * @internal
 */
export function GlobalPerspectiveNav(props: {
  /** Stretches each picker to its parent's width, as in the mobile nav drawer. */
  fullWidth?: boolean
}) {
  const {fullWidth} = props
  const extension = usePerspectiveNavExtension()
  const releases = (
    <GlobalReleasesMenuFooterContext.Provider value={extension?.releasesMenuFooter ?? null}>
      <ReleasesNav fullWidth={fullWidth} showDetailLinks withReleasesToolButton />
    </GlobalReleasesMenuFooterContext.Provider>
  )

  return (
    <BoundaryElementProvider element={typeof document === 'undefined' ? null : document.body}>
      {resolveGlobalPerspective(extension, {
        variants: null,
        releases,
        stock: releases,
        placement: fullWidth ? 'drawer' : 'navbar',
      })}
    </BoundaryElementProvider>
  )
}

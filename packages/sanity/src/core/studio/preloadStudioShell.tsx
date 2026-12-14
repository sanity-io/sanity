import {useEffect} from 'react'

import {LazyDialog} from '../../ui-components/dialog/LazyDialog'
import {preloadLazyTooltip} from '../../ui-components/tooltip/LazyTooltip'

/**
 * Starts fetching the code-split studio shell (default layout and navbar) so that the fetch
 * overlaps with workspace loading instead of adding a round trip once the workspace is ready.
 * The imports resolve to the same chunks the lazy components request, so nothing is loaded twice.
 */
function preloadStudioShell(): void {
  Promise.all([
    import('./StudioLayoutComponent.lazy'),
    import('./components/navbar/StudioNavbar.lazy'),
    // The login screen and the avatars render these through facades whose Base UI chunks are not in
    // the sign-in graph; with them loaded, a tooltip or dialog does not mount after its child
    preloadLazyTooltip(),
    LazyDialog.preload(),
  ]).catch(() => {
    // Ignored: rendering the lazy components surfaces load failures through the error boundary.
  })
}

/**
 * Mount inside the authenticated part of the tree; renders nothing.
 *
 * @internal
 */
export function PreloadStudioShell(): null {
  useEffect(() => {
    preloadStudioShell()
  }, [])

  return null
}

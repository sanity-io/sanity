import {semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {pressAreaMarker} from './DialogBreadcrumbs.stylex'

export const breadcrumbStyles = stylex.create({
  /** Caps a crumb so a long title ellipsizes instead of pushing its siblings out. */
  item: {
    maxWidth: 250,
  },

  /**
   * `PressArea` has no hover state of its own, so the surface inside it shows the hover feedback
   * the breadcrumbs had as bleed buttons. The `PressArea` carries `pressAreaMarker`.
   */
  surface: {
    backgroundColor: {
      default: null,
      [stylex.when.ancestor(':hover', pressAreaMarker)]:
        semantic['--sanity-color-bleed-default-hovered-bg'],
    },
  },
})

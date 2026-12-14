import {lazy} from 'react'

import {definePlugin} from '../../config/definePlugin'
import {diffViewUsEnglishLocaleBundle} from '../i18n'
import {compareVersionsFieldAction} from './compareVersionsFieldAction'

const DiffViewDocumentLayout = lazy(() => import('../components/DiffViewDocumentLayout'))

/**
 * The diff view ("Compare versions"): the comparison dialog, opened from the URL, and the
 * document's "Compare versions" menu item. The dialog is a document layout, so every host that
 * renders the document layouts gets it. A document rendered inside
 * `<DiffViewContext value={null}>` (from `sanity/_singletons`) has neither.
 *
 * @internal
 */
export const diffView = definePlugin({
  name: 'sanity/diff-view',

  document: {
    components: {
      unstable_layout: DiffViewDocumentLayout,
    },
    unstable_fieldActions: [compareVersionsFieldAction],
  },

  i18n: {
    bundles: [diffViewUsEnglishLocaleBundle],
  },
})

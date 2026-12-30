import noop from 'lodash-es/noop.js'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {releasesUsEnglishLocaleBundle} from '../../../../i18n'
import {CopyToDraftsDialog} from '../CopyToDraftsDialog'

function confirmCopyToDrafts() {
  return Promise.resolve()
}

/**
 * Chromatic sentinel for the "copy version to draft" override dialog after
 * the ui5 Text migration. Product header, body, and "Yes, override Draft"
 * confirm sit next to the Dialog footer row — a mix TypeScript will not
 * catch. Idle only (no loading). Harness for the co-located Storybook CSF
 * file, which waits for the dialog and blurs auto-focus.
 */
export function CopyToDraftsDialogStory() {
  return (
    <TestWrapper i18nBundles={[releasesUsEnglishLocaleBundle]} schemaTypes={[]}>
      <CopyToDraftsDialog onClose={noop} onConfirm={confirmCopyToDrafts} />
    </TestWrapper>
  )
}

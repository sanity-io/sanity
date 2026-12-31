import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {variantsUsEnglishLocaleBundle} from '../../../i18n'
import {DeleteVariantDialog} from '../DeleteVariantDialog'

const NOOP = () => undefined

/**
 * Chromatic sentinel for the delete-variant confirmation dialog after the
 * ui5 Text migration: muted body with the fixture title, critical confirm
 * footer, and the deleting state that hides cancel and shows a loading
 * confirm. No variant store.
 */
export function DeleteVariantDialogStory(props: {isDeleting?: boolean}) {
  const {isDeleting = false} = props
  return (
    <TestWrapper i18nBundles={[variantsUsEnglishLocaleBundle]} schemaTypes={[]}>
      <DeleteVariantDialog
        isDeleting={isDeleting}
        onClose={NOOP}
        onConfirm={NOOP}
        variantTitle="Alpha audience"
      />
    </TestWrapper>
  )
}

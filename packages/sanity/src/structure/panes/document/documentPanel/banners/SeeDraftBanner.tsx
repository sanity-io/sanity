import {usePerspective, useWorkspace} from 'sanity'
import {useTranslation} from 'sanity/i18n'
import {Text} from 'ui5'

import {getTargetSiblings} from '../../../../../core/hooks/useTargetDocumentState'
import {useSetPerspective} from '../../../../../core/perspective/useSetPerspective'
import {type DocumentBannerDescription} from '../../../../../document-editor/banners/types'
import {usePaneRouter} from '../../../../components/paneRouter/usePaneRouter'
import {structureLocaleNamespace} from '../../../../i18n'
import {shouldShowSeeDraftBanner} from '../../../../shouldShowSeeDraftBanner'
import {useDocumentPane} from '../../useDocumentPane'
import {useFormBannersAllowed} from './bannerConditions'

/** A published document can be edited in the drafts perspective (see `shouldShowSeeDraftBanner`). */
export function useSeeDraftBanner(): DocumentBannerDescription | null {
  const {t} = useTranslation(structureLocaleNamespace)
  const {schemaType, targetDocumentState} = useDocumentPane()
  const {selectedPerspective} = usePerspective()
  const setPerspective = useSetPerspective()
  const workspace = useWorkspace()
  const variantsEnabled = Boolean(workspace.beta?.variants?.enabled)
  const {params} = usePaneRouter()
  const allowed = useFormBannersAllowed()

  if (
    !allowed ||
    !shouldShowSeeDraftBanner({
      selectedPerspective,
      schemaType,
      workspace,
      siblings: getTargetSiblings(targetDocumentState),
      isHistoryRevision: Boolean(params?.rev),
    })
  ) {
    return null
  }

  return {
    // Variants on: neutral grey, since purple (suggest) is the variants tone and this banner is about
    // drafts. Variants off: purple, as before.
    tone: variantsEnabled ? 'neutral' : 'suggest',
    testId: 'see-draft-banner',
    content: (
      <Text size={1} as="div" trim={true} tone={variantsEnabled ? undefined : 'suggest'}>
        {t('banners.published.see-draft.text')}
      </Text>
    ),
    action: {
      text: t('banners.published.see-draft.action'),
      tone: variantsEnabled ? undefined : 'suggest',
      onClick: () => setPerspective('drafts'),
      mode: 'default',
    },
  }
}

import {useCallback} from 'react'
import {useWorkspace} from 'sanity'
import {useTranslation} from 'sanity/i18n'
import {Text} from 'ui5'

import {useSetPerspective} from '../../../../../core/perspective/useSetPerspective'
import {structureLocaleNamespace} from '../../../../i18n'
import {Banner} from './Banner'

/** A published document can be edited in the drafts perspective (see `shouldShowSeeDraftBanner`). */
export function SeeDraftBanner() {
  const {t} = useTranslation(structureLocaleNamespace)
  const setPerspective = useSetPerspective()
  const variantsEnabled = Boolean(useWorkspace().beta?.variants?.enabled)

  const handleSeeDraft = useCallback(() => {
    setPerspective('drafts')
  }, [setPerspective])

  // Variants on: neutral grey, since purple (suggest) is the variants tone and this banner is about
  // drafts. Variants off: purple, as before.
  const tone = variantsEnabled ? 'neutral' : 'suggest'

  return (
    <Banner
      tone={tone}
      data-testid="see-draft-banner"
      content={
        <Text size={1} as="div" trim={true} tone={variantsEnabled ? undefined : 'suggest'}>
          {t('banners.published.see-draft.text')}
        </Text>
      }
      action={{
        text: t('banners.published.see-draft.action'),
        tone: variantsEnabled ? undefined : 'suggest',
        onClick: handleSeeDraft,
        mode: 'default',
      }}
    />
  )
}

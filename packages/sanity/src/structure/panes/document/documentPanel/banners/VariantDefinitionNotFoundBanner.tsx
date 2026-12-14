import {Text} from '@astryxdesign/core/Text'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {Translate, useTranslation} from 'sanity/i18n'

import {useSetVariant} from '../../../../../core/perspective/useSetVariant'
import {structureLocaleNamespace} from '../../../../i18n'
import {Banner} from './Banner'

/**
 * Shown when the variant requested via the router sticky param matches no `system.variant`
 * definition (it was deleted, or the URL names one that never existed). An explicit error
 * surface: an invalid variant selection must never silently behave like "no variant selected".
 * It never names the variant by its id, which is all the URL carries; a follow-up could load the
 * deleted definition's title from the history API. Back to Default clears the selection.
 */
export function VariantDefinitionNotFoundBanner() {
  const {t} = useTranslation(structureLocaleNamespace)
  const setVariant = useSetVariant()

  return (
    <Banner
      truncateChips
      tone="caution"
      icon={WarningOutlineIcon}
      content={
        <Text
          type="supporting"
          color="inherit"
          as="div"
          hasCapsize
          data-testid="variant-definition-not-found-banner"
        >
          {t('banners.variant.definition-not-found-unknown')}
        </Text>
      }
      action={{
        text: t('banners.variant.action.back-to-default'),
        mode: 'default',
        onClick: () => setVariant({variantId: undefined}),
      }}
    />
  )
}

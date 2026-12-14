import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {Translate, useTranslation} from 'sanity/i18n'
import {Text} from 'ui5'

import {useSetVariant} from '../../../../../core/perspective/useSetVariant'
import {structureLocaleNamespace} from '../../../../i18n'
import {usePaneVariant} from '../../usePaneVariant'
import {Banner} from './Banner'

/**
 * Shown when the variant requested via the router sticky param matches no `system.variant`
 * definition (it was deleted, or the URL names one that never existed). An explicit error
 * surface: an invalid variant selection must never silently behave like "no variant selected".
 * It never names the variant by its id, which is all the URL carries; a follow-up could load the
 * deleted definition's title from the history API. Back to Default clears the selection where it was
 * made: the pane's own variant, or else the navbar's, so the document list stops asking for it too.
 */
export function VariantDefinitionNotFoundBanner() {
  const {t} = useTranslation(structureLocaleNamespace)
  const setVariant = useSetVariant()
  const pane = usePaneVariant()

  return (
    <Banner
      truncateChips
      tone="caution"
      icon={WarningOutlineIcon}
      content={
        <Text
          size={1}
          as="div"
          trim={true}
          tone="caution"
          data-testid="variant-definition-not-found-banner"
        >
          {t('banners.variant.definition-not-found-unknown')}
        </Text>
      }
      action={{
        text: t('banners.variant.action.back-to-default'),
        mode: 'default',
        onClick: () =>
          pane.local
            ? pane.setVariant({variantId: undefined})
            : setVariant({variantId: undefined, scope: 'global'}),
      }}
    />
  )
}

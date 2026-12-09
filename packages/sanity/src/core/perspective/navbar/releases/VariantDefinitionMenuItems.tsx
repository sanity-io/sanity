import {AddIcon} from '@sanity/icons/Add'
import {Suspense, use} from 'react'
import {VariantsModePromiseContext} from 'sanity/_singletons'
import {useIntentLink} from 'sanity/router'

import {MenuItem} from '../../../../ui-components/menuItem/MenuItem'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {VariantMark} from '../../../variants/components/VariantMark'
import {useVariantsUpsell} from '../../../variants/contexts/upsell/useVariantsUpsell'
import {VARIANTS_INTENT} from '../../../variants/plugin'

/**
 * Opens the create variant definition dialog, or the upsell dialog when the plan lacks content
 * variants. Hidden when the feature check failed, so nothing creates a variant the plan may not
 * include. The same check as the navbar variants menu's New audience.
 */
function NewVariantDefinitionMenuItem({onCreate}: {onCreate: () => void}) {
  const {t} = useTranslation()
  const {handleOpenDialog} = useVariantsUpsell()
  const modePromise = use(VariantsModePromiseContext)
  // The navbar renders outside the variants plugin; without its provider there is no check to read
  const mode = modePromise ? use(modePromise) : 'default'

  if (mode === null) return null

  return (
    <MenuItem
      data-testid="new-variant-definition-menu-item"
      onClick={mode === 'upsell' ? () => handleOpenDialog('navbar') : onCreate}
      icon={AddIcon}
      text={t('navbar.variant.menu.new-variant-definition')}
    />
  )
}

/**
 * The variant definition rows at the foot of the navbar releases menu, while the navbar has no
 * variants menu of its own: View variant definitions (the Variants tool) and New variant
 * definition.
 *
 * @internal
 */
export function VariantDefinitionMenuItems(props: {onCreate: () => void}) {
  const {t} = useTranslation()
  const {href, onClick} = useIntentLink({intent: VARIANTS_INTENT})

  return (
    <>
      <MenuItem
        as="a"
        data-testid="view-variant-definitions-menu-item"
        href={href}
        icon={<VariantMark size="row" />}
        onClick={onClick}
        text={t('navbar.variant.menu.view-variant-definitions')}
      />
      <Suspense fallback={null}>
        <NewVariantDefinitionMenuItem onCreate={props.onCreate} />
      </Suspense>
    </>
  )
}

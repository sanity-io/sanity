import {RhombusAddIcon} from '@sanity/icons/RhombusAdd'
import {useCallback, useMemo} from 'react'
import {type DocumentActionComponent, useWorkspace} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {DEFAULT_VARIANT_TYPE_KEY} from '../../core/variants/util/variantType'
import {
  CREATE_VARIANT_PARAM,
  CREATE_VARIANT_UNPICKED,
  DOCUMENT_GROUP_INSPECTOR_NAME,
} from '../panes/document/constants'
import {useSelectedVariant} from '../panes/document/documentPanel/header/DocumentPanelNavigation/variants/useSelectedVariant'
import {useDocumentPane} from '../panes/document/useDocumentPane'

// React Compiler needs functions that are hooks to have the `use` prefix, pascal case are treated as a component, these are hooks even though they're confusingly named `DocumentActionComponent`
/**
 * Create variant, in the document's action menu: opens the document inventory with its Create
 * variant form, as the inventory's own Create variant button does. With a variant selected, the
 * form opens with that variant picked; with Default, with none picked. Only with variants on.
 *
 * @internal
 */
export const useCreateVariantAction: DocumentActionComponent = () => {
  const {t} = useTranslation()
  const variantsEnabled = useWorkspace().beta?.variants?.enabled === true
  const {openInspector} = useDocumentPane()
  const selectedVariant = useSelectedVariant(DEFAULT_VARIANT_TYPE_KEY)
  const variantId = selectedVariant?._id

  const handle = useCallback(() => {
    openInspector(DOCUMENT_GROUP_INSPECTOR_NAME, {
      [CREATE_VARIANT_PARAM]: variantId ?? CREATE_VARIANT_UNPICKED,
    })
  }, [openInspector, variantId])

  return useMemo(() => {
    if (!variantsEnabled) return null
    return {
      icon: RhombusAddIcon,
      label: t('document-group.create-variant'),
      onHandle: handle,
    }
  }, [handle, t, variantsEnabled])
}

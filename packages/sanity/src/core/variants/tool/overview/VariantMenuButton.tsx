import {CopyIcon} from '@sanity/icons/Copy'
import {EditIcon} from '@sanity/icons/Edit'
import {TrashIcon} from '@sanity/icons/Trash'
import {MenuDivider} from '@sanity/ui/menu'
import {useState} from 'react'

import {Menu} from '../../../../ui-components/menu/Menu'
import {MenuButton} from '../../../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../../../ui-components/menuItem/MenuItem'
import {ContextMenuButton} from '../../../components/contextMenuButton/ContextMenuButton'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {DeleteVariantDialog} from '../../components/dialog/DeleteVariantDialog'
import {DuplicateVariantDialog} from '../../components/dialog/DuplicateVariantDialog'
import {EditVariantDialog} from '../../components/dialog/EditVariantDialog'
import {useVariantDeleteAction} from '../../hooks/useVariantDeleteAction'
import {useVariantDuplicateAction} from '../../hooks/useVariantDuplicateAction'
import {variantsLocaleNamespace} from '../../i18n'
import {type SystemVariant} from '../../types'
import {getVariantId, getVariantTitle} from '../util'

export function VariantMenuButton({
  documentCount,
  variant,
}: {
  documentCount?: number | null
  variant: SystemVariant
}) {
  const {t} = useTranslation(variantsLocaleNamespace)
  const variantTitle = getVariantTitle(variant)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const {
    deleteDisabled,
    deleteDisabledTooltip,
    handleCloseDeleteDialog,
    handleConfirmDelete,
    handleDelete,
    isDeleteDialogOpen,
    isDeleting,
    variantTitle: dialogVariantTitle,
  } = useVariantDeleteAction(variant._id, {
    documentCount,
    location: 'variants_overview',
    variantTitle,
  })
  const {handleCloseDuplicateDialog, handleDuplicate, handleDuplicated, isDuplicateDialogOpen} =
    useVariantDuplicateAction()

  return (
    <>
      <MenuButton
        button={<ContextMenuButton disabled={isDeleting} loading={isDeleting} />}
        id={`variant-actions-${getVariantId(variant._id)}`}
        menu={
          <Menu>
            <MenuItem
              icon={EditIcon}
              onClick={() => setIsEditDialogOpen(true)}
              text={t('overview.action.edit-variant')}
            />
            <MenuItem
              data-testid="duplicate-variant-menu-item"
              icon={CopyIcon}
              onClick={handleDuplicate}
              text={t('overview.action.duplicate-variant')}
            />
            <MenuDivider />
            <MenuItem
              disabled={deleteDisabled}
              icon={TrashIcon}
              onClick={handleDelete}
              text={t('overview.action.delete-variant')}
              tone="critical"
              tooltipProps={deleteDisabledTooltip ? {content: deleteDisabledTooltip} : undefined}
            />
          </Menu>
        }
        popover={{placement: 'bottom-end', portal: true}}
      />
      {isEditDialogOpen && (
        <EditVariantDialog
          location="variants_overview"
          onCancel={() => setIsEditDialogOpen(false)}
          onSubmit={() => setIsEditDialogOpen(false)}
          variant={variant}
        />
      )}
      {isDuplicateDialogOpen && (
        <DuplicateVariantDialog
          documentCount={documentCount}
          onCancel={handleCloseDuplicateDialog}
          onDuplicated={handleDuplicated}
          variant={variant}
        />
      )}
      {isDeleteDialogOpen && (
        <DeleteVariantDialog
          isDeleting={isDeleting}
          onClose={handleCloseDeleteDialog}
          onConfirm={handleConfirmDelete}
          variantTitle={dialogVariantTitle}
        />
      )}
    </>
  )
}

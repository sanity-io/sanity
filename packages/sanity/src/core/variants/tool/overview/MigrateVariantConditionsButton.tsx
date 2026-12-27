import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {useCallback, useState} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {MigrateVariantConditionsDialog} from '../../components/dialog/MigrateVariantConditionsDialog'
import {useMigrateVariantConditions} from '../../hooks/useMigrateVariantConditions'
import {variantsLocaleNamespace} from '../../i18n'
import {type SystemVariant} from '../../types'

/**
 * Migrates `variants` to the array conditions shape once the user confirms. Takes the place of
 * the overview's create action while any definition still uses the legacy object shape.
 *
 * @internal
 */
export function MigrateVariantConditionsButton(props: {
  variants: SystemVariant[]
}): React.JSX.Element {
  const {variants} = props
  const {t} = useTranslation(variantsLocaleNamespace)
  const {hasPermission, isMigrating, migrate, pending} = useMigrateVariantConditions(variants)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const handleOpenDialog = useCallback(() => setIsDialogOpen(true), [])
  const handleCloseDialog = useCallback(() => setIsDialogOpen(false), [])
  const handleConfirm = useCallback(async () => {
    await migrate()
    setIsDialogOpen(false)
  }, [migrate])

  return (
    <>
      <Button
        data-testid="variants-migration-button"
        disabled={hasPermission !== true || isMigrating}
        icon={WarningOutlineIcon}
        onClick={handleOpenDialog}
        text={t('overview.migration.action')}
        tone="caution"
        tooltipProps={{
          content:
            hasPermission === false
              ? t('migration.permission-error')
              : t('overview.migration.tooltip', {count: pending.length}),
          placement: 'bottom',
          portal: true,
        }}
      />
      {isDialogOpen && (
        <MigrateVariantConditionsDialog
          isMigrating={isMigrating}
          onClose={handleCloseDialog}
          onConfirm={handleConfirm}
          variants={pending}
        />
      )}
    </>
  )
}

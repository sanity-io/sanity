import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {Box, Text, Flex, Icon} from '@sanity/ui'
import {useCallback, useState} from 'react'

import {Button} from '../../../ui-components/button/Button'
import {toneClassName} from '../../../ui-components/tones/tones'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {MigrateVariantConditionsDialog} from '../components/dialog/MigrateVariantConditionsDialog'
import {useMigrateVariantConditions} from '../hooks/useMigrateVariantConditions'
import {variantsLocaleNamespace} from '../i18n'
import {type SystemVariant} from '../types'

/**
 * Warns that `variants` still store their conditions in the legacy object shape, with an action
 * that migrates all of them once the user confirms. Renders nothing once none of them need
 * migrating.
 *
 * @internal
 */
export function VariantConditionsMigrationBanner(props: {
  actionText: string
  description: string
  testId: string
  variants: SystemVariant[]
}): React.JSX.Element | null {
  const {actionText, description, testId, variants} = props
  const {t} = useTranslation(variantsLocaleNamespace)
  const {hasPermission, isMigrating, migrate, pending} = useMigrateVariantConditions(variants)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const handleOpenDialog = useCallback(() => setIsDialogOpen(true), [])
  const handleCloseDialog = useCallback(() => setIsDialogOpen(false), [])
  const handleConfirm = useCallback(async () => {
    await migrate()
    setIsDialogOpen(false)
  }, [migrate])

  if (pending.length === 0) {
    return null
  }

  return (
    <>
      <Box
        className={toneClassName('caution')}
        data-testid={testId}
        radius={3}
        paddingX={2}
        paddingY={2}
      >
        <Flex alignItems="center" gap={3} paddingX={2}>
          <Icon size={0} style={{margin: '-0.3125rem'}} icon={WarningOutlineIcon} tone="caution" />
          <Flex alignItems="center" flexBasis="0%" flexGrow={1} gap={2} paddingY={2}>
            <Text size={1} weight="medium" as="div" trim={true} tone="caution">
              {description}
            </Text>
          </Flex>
          <Flex flexBasis="auto" flexGrow={0} flexShrink={0}>
            <Button
              data-testid={`${testId}-action`}
              disabled={hasPermission !== true || isMigrating}
              mode="bleed"
              onClick={handleOpenDialog}
              text={actionText}
              tone="caution"
              tooltipProps={
                hasPermission === false ? {content: t('migration.permission-error')} : undefined
              }
            />
          </Flex>
        </Flex>
      </Box>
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

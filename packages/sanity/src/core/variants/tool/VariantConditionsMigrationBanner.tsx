import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useState} from 'react'

import {Button} from '../../../ui-components/button/Button'
import {StudioCard} from '../../astryx'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {MigrateVariantConditionsDialog} from '../components/dialog/MigrateVariantConditionsDialog'
import {useMigrateVariantConditions} from '../hooks/useMigrateVariantConditions'
import {variantsLocaleNamespace} from '../i18n'
import {type SystemVariant} from '../types'

const styles = stylex.create({
  banner: {
    padding: primitives['--sanity-space-2'],
  },
  row: {
    paddingInline: primitives['--sanity-space-2'],
  },
  icon: {
    width: primitives['--sanity-font-text-0-icon-size'],
    height: primitives['--sanity-font-text-0-icon-size'],
    margin: '-0.3125rem',
    color: 'var(--card-icon-color)',
  },
  text: {
    flexBasis: '0%',
    flexGrow: 1,
    paddingBlock: primitives['--sanity-space-2'],
  },
  action: {
    flexBasis: 'auto',
    flexGrow: 0,
    flexShrink: 0,
  },
})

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
      <StudioCard data-testid={testId} radius={3} tone="caution" xstyle={styles.banner}>
        <HStack align="center" gap={3} xstyle={styles.row}>
          <Icon icon={WarningOutlineIcon} xstyle={styles.icon} />
          <HStack align="center" gap={2} xstyle={styles.text}>
            <Text as="div" color="inherit" hasCapsize type="label">
              {description}
            </Text>
          </HStack>
          <HStack xstyle={styles.action}>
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
          </HStack>
        </HStack>
      </StudioCard>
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

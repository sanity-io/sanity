import {Text, Box, VStack} from '@sanity/ui'
import {clsx} from 'clsx'

import {Dialog} from '../../../../ui-components/dialog/Dialog'
import {toneClassName} from '../../../../ui-components/tones/tones'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {variantsLocaleNamespace} from '../../i18n'
import {getVariantConditionsText, getVariantTitle} from '../../tool/util'
import {type SystemVariant} from '../../types'
import {preview} from './MigrateVariantConditionsDialog.css'

const MIGRATION_DOCUMENTATION_URL =
  'https://www.sanity.io/docs/content-variants/migrating-variant-conditions'

/**
 * Confirms migrating `variants` to the array conditions shape: explains what changes and lists
 * the definitions that will be migrated.
 *
 * @internal
 */
export function MigrateVariantConditionsDialog(props: {
  isMigrating: boolean
  onClose: () => void
  onConfirm: () => void
  variants: SystemVariant[]
}): React.JSX.Element {
  const {isMigrating, onClose, onConfirm, variants} = props
  const {t} = useTranslation(variantsLocaleNamespace)
  const count = variants.length

  return (
    <Dialog
      data-testid="migrate-variant-conditions-dialog"
      footer={{
        cancelButton: {disabled: isMigrating},
        confirmButton: {
          disabled: isMigrating,
          tone: 'default',
          loading: isMigrating,
          onClick: onConfirm,
          text: t('migration.dialog.action.confirm'),
        },
      }}
      header={t('migration.dialog.title', {count})}
      id="migrate-variant-conditions-dialog"
      onClose={isMigrating ? undefined : onClose}
      width={1}
    >
      <VStack gap={4}>
        <Text size={1} as="div">
          {t('migration.dialog.description')}{' '}
          <a
            aria-label={t('migration.dialog.read-more.aria-label')}
            href={MIGRATION_DOCUMENTATION_URL}
            rel="noopener noreferrer"
            target="_blank"
          >
            {t('migration.dialog.read-more')}
          </a>
        </Text>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            {t('migration.dialog.preview-label', {count})}
          </Text>
          <Box border className={clsx(preview, toneClassName())} radius={2} overflow="auto">
            <VStack data-testid="migrate-variant-conditions-preview">
              {variants.map((variant) => (
                <Box key={variant._id} paddingX={3} paddingY={2}>
                  <VStack gap={2}>
                    <Text size={1} weight="medium" as="div" truncate={1} trim={true}>
                      {getVariantTitle(variant)}
                    </Text>
                    <Text muted size={1} as="div" truncate={1} trim={true}>
                      {getVariantConditionsText(variant.conditions) ||
                        t('overview.table.no-conditions')}
                    </Text>
                  </VStack>
                </Box>
              ))}
            </VStack>
          </Box>
        </VStack>
      </VStack>
    </Dialog>
  )
}

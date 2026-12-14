import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {Dialog} from '../../../../ui-components/dialog/Dialog'
import {StudioCard} from '../../../astryx'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {variantsLocaleNamespace} from '../../i18n'
import {getVariantConditionsText, getVariantTitle} from '../../tool/util'
import {type SystemVariant} from '../../types'

const styles = stylex.create({
  list: {
    maxHeight: 240,
  },
  row: {
    paddingInline: primitives['--sanity-space-3'],
    paddingBlock: primitives['--sanity-space-2'],
  },
})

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
      <VStack gap={5}>
        <Text as="div" hasCapsize type="supporting">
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
          <Text as="div" color="secondary" hasCapsize type="label">
            {t('migration.dialog.preview-label', {count})}
          </Text>
          <StudioCard border radius={2} overflow="auto" xstyle={styles.list}>
            <VStack data-testid="migrate-variant-conditions-preview">
              {variants.map((variant) => (
                <div key={variant._id} {...stylex.props(styles.row)}>
                  <VStack gap={2}>
                    <Text as="div" hasCapsize maxLines={1} type="label">
                      {getVariantTitle(variant)}
                    </Text>
                    <Text as="div" color="secondary" hasCapsize maxLines={1} type="supporting">
                      {getVariantConditionsText(variant.conditions) ||
                        t('overview.table.no-conditions')}
                    </Text>
                  </VStack>
                </div>
              ))}
            </VStack>
          </StudioCard>
        </VStack>
      </VStack>
    </Dialog>
  )
}

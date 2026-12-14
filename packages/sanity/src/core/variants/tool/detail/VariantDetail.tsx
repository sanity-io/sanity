import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {useTelemetry} from '@sanity/telemetry/react'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useEffect, useMemo} from 'react'
import {useRouter} from 'sanity/router'

import {StudioCard} from '../../../astryx'
import {DetailBackButton, DetailIdentity} from '../../../components/detailLayout'
import {LoadingBlock} from '../../../components/loadingBlock/LoadingBlock'
import {RelativeTime} from '../../../components/RelativeTime'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {VariantDefinitionOpened} from '../../__telemetry__/variants.telemetry'
import {ConditionMismatchIndicator} from '../../components/ConditionMismatchIndicator'
import {useVariantConditionMismatches, useVariantTypes} from '../../hooks/useVariantConditions'
import {useVariantDocuments} from '../../hooks/useVariantDocuments'
import {variantsLocaleNamespace} from '../../i18n'
import {useAllVariants} from '../../store/useAllVariants'
import {getVariantType} from '../../util/variantType'
import {
  decodeVariantIdFromRoute,
  getVariantDescription,
  getVariantId,
  getVariantTitle,
} from '../util'
import {VariantConditionsMigrationBanner} from '../VariantConditionsMigrationBanner'
import {groupVariantDocumentsByGroup} from './groupVariantDocumentsByGroup'
import {VariantActionRail} from './VariantActionRail'
import {VariantDocumentsEmptyState} from './VariantDocumentsEmptyState'
import {VariantDocumentsTable} from './VariantDocumentsTable'
import {VariantTargeting, type VariantTargetingCondition} from './VariantTargeting'

const styles = stylex.create({
  page: {
    display: 'flex',
    flexDirection: 'column',
    flexBasis: '0%',
    flexGrow: 1,
    height: '100%',
  },
  clip: {
    overflow: 'hidden',
  },
  noShrink: {
    flex: 'none',
  },
  // container[3], so the header aligns with the table's row content below (the shared Table
  // centers rows at container[3]) instead of spreading edge-to-edge on wide screens
  container: {
    flexBasis: 'auto',
    flexGrow: 0,
    flexShrink: 0,
    marginInline: 'auto',
    maxWidth: primitives['--sanity-container-3'],
    width: '100%',
  },
  // paddingX={2} (8px) matches the table's first-column content inset so the back button and
  // actions line up with the row content below
  inset: {
    paddingInline: primitives['--sanity-space-2'],
  },
  grow: {
    alignItems: 'center',
    flexBasis: '0%',
    flexGrow: 1,
  },
  actions: {
    flexBasis: 'auto',
    flexGrow: 0,
    flexShrink: 0,
  },
  notFound: {
    padding: primitives['--sanity-space-4'],
  },
  description: {
    maxWidth: 560,
    whiteSpace: 'pre-wrap',
  },
})

export function VariantDetail() {
  const router = useRouter()
  const {t} = useTranslation(variantsLocaleNamespace)
  const telemetry = useTelemetry()
  const variantTypes = useVariantTypes()
  const showVariantType = variantTypes.status === 'ready' && variantTypes.types.length > 1
  const variantIdRaw =
    typeof router.state.variantId === 'string' ? router.state.variantId : undefined
  const variantId = decodeVariantIdFromRoute(variantIdRaw)
  const {byId, loading} = useAllVariants()

  const variant = variantId ? byId.get(variantId) : undefined
  const variantFound = variant !== undefined
  useEffect(() => {
    if (variantFound) telemetry.log(VariantDefinitionOpened)
  }, [telemetry, variantFound])

  const conditionMismatches = useVariantConditionMismatches(
    variant?.conditions,
    getVariantType(variant),
  )
  const {
    loading: documentsLoading,
    results: variantDocuments,
    error: variantDocumentsError,
  } = useVariantDocuments(variant?._id)

  const tableRows = useMemo(
    () => groupVariantDocumentsByGroup(variantDocuments),
    [variantDocuments],
  )

  // The definition's targeting, read as sentences in the header: each
  // condition with the warning when the schema no longer matches it.
  const targetingConditions = useMemo<VariantTargetingCondition[]>(() => {
    if (!variant) return []
    return variant.conditions.map(({name, value}) => {
      const mismatch = conditionMismatches.find((item) => item.key === name)
      return {
        name,
        value,
        trailing: mismatch ? <ConditionMismatchIndicator mismatches={[mismatch]} /> : undefined,
      }
    })
  }, [conditionMismatches, variant])

  // A stable component for the table's empty state: a new definition's page says where its documents
  // come from instead of only that there are none.
  const renderEmptyState = useCallback(
    () => (variant ? <VariantDocumentsEmptyState variant={variant} /> : <></>),
    [variant],
  )

  if (loading) {
    return <LoadingBlock fill title={t('detail.loading')} />
  }

  if (!variant) {
    return (
      <div {...stylex.props(styles.page)}>
        <StudioCard borderBottom padding={3} xstyle={styles.noShrink}>
          <DetailBackButton onClick={() => router.navigate({})} text={t('detail.back')} />
        </StudioCard>
        <div {...stylex.props(styles.notFound)}>
          <StudioCard border padding={4} radius={3}>
            <VStack gap={3}>
              <Text as="div" hasCapsize type="body" weight="semibold">
                {t('detail.not-found.title')}
              </Text>
              <Text as="div" color="secondary" hasCapsize type="supporting">
                {t('detail.not-found.description')}
              </Text>
            </VStack>
          </StudioCard>
        </div>
      </div>
    )
  }

  const description = getVariantDescription(variant)

  return (
    <div {...stylex.props(styles.page, styles.clip)}>
      {/* Header region: a top rail (back on the left, action rail on the right), then the
          definition in one column with its targeting below. No borderBottom:
          the command lane below already carries a divider, and the table's own row lines are enough —
          a header border here would double-line the filter tabs (and Releases has none). */}
      <StudioCard paddingY={3} xstyle={styles.noShrink}>
        <div {...stylex.props(styles.container)}>
          <div {...stylex.props(styles.inset)}>
            <VStack gap={5}>
              <HStack align="center" gap={3}>
                <HStack align="center" xstyle={styles.grow}>
                  <DetailBackButton
                    onClick={() => router.navigate({})}
                    testId="back-to-variants-button"
                    text={t('detail.back')}
                  />
                </HStack>
                <HStack data-testid="variant-detail-actions" xstyle={styles.actions}>
                  <VariantActionRail
                    documentCount={tableRows.length}
                    documentsLoading={documentsLoading}
                    variant={variant}
                  />
                </HStack>
              </HStack>
              {/* One left-aligned column, read top to bottom: the title, when it was created, the
                  description, then the targeting. The document count is on the table's heading below. */}
              <VStack gap={8}>
                <VStack gap={3}>
                  <DetailIdentity
                    title={getVariantTitle(variant)}
                    titleAs="h1"
                    titlePlaceholder={t('overview.table.variant')}
                    titleTestId="variant-title-display"
                  />
                  <Text
                    as="div"
                    color="secondary"
                    data-testid="variant-detail-created"
                    hasCapsize
                    type="supporting"
                  >
                    {t('detail.footer.created')}{' '}
                    <RelativeTime minimal time={variant._createdAt} useTemporalPhrase />
                  </Text>
                  {description && (
                    <Text
                      as="div"
                      color="secondary"
                      data-testid="variant-description-display"
                      hasCapsize
                      type="body"
                      xstyle={styles.description}
                    >
                      {description}
                    </Text>
                  )}
                </VStack>
                <VariantTargeting
                  conditions={targetingConditions}
                  priority={variant.priority}
                  variantType={showVariantType ? getVariantType(variant) : undefined}
                />
              </VStack>
              {variant.needsMigration && (
                <VariantConditionsMigrationBanner
                  actionText={t('detail.migration.action')}
                  description={t('detail.migration.description')}
                  testId="variant-detail-migration-banner"
                  variants={[variant]}
                />
              )}
            </VStack>
          </div>
        </div>
      </StudioCard>
      <div {...stylex.props(styles.page, styles.clip)}>
        <StudioCard paddingY={2} xstyle={styles.noShrink}>
          <div {...stylex.props(styles.container)}>
            <div {...stylex.props(styles.inset)}>
              <HStack align="center" data-testid="variant-documents-heading" gap={2}>
                <Text as="h2" hasCapsize type="label" weight="semibold">
                  {t('detail.documents.title')}
                </Text>
                <Text
                  color="secondary"
                  data-testid="variant-documents-count"
                  hasCapsize
                  type="supporting"
                >
                  {documentsLoading ? '…' : String(tableRows.length)}
                </Text>
              </HStack>
            </div>
          </div>
        </StudioCard>
        {variantDocumentsError ? (
          <div {...stylex.props(styles.notFound)}>
            <Text as="div" color="secondary" hasCapsize type="supporting">
              {t('detail.documents.error')}
            </Text>
          </div>
        ) : (
          <VariantDocumentsTable
            emptyState={renderEmptyState}
            loading={documentsLoading}
            rows={tableRows}
            variantId={getVariantId(variant._id)}
          />
        )}
      </div>
    </div>
  )
}

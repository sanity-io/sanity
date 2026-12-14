import {useTelemetry} from '@sanity/telemetry/react'
import {Text, Container, Flex, Box, VStack} from '@sanity/ui'
import {useCallback, useEffect, useMemo} from 'react'
import {useRouter} from 'sanity/router'

import {toneClassName} from '../../../../ui-components/tones/tones'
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
import {descriptionBox, descriptionText} from './VariantDetail.css'
import {VariantDocumentsEmptyState} from './VariantDocumentsEmptyState'
import {VariantDocumentsTable} from './VariantDocumentsTable'
import {VariantTargeting, type VariantTargetingCondition} from './VariantTargeting'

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
      <Flex flexDirection="column" flexBasis="0%" flexGrow={1} height="100%">
        <Box borderBottom className={toneClassName()} flexShrink={0} padding={3}>
          <DetailBackButton onClick={() => router.navigate({})} text={t('detail.back')} />
        </Box>
        <Box padding={4}>
          <Box border className={toneClassName()} padding={4} radius={3}>
            <VStack gap={3}>
              <Text size={2} weight="semibold" as="div" trim={true}>
                {t('detail.not-found.title')}
              </Text>
              <Text muted size={1} as="div" trim={true}>
                {t('detail.not-found.description')}
              </Text>
            </VStack>
          </Box>
        </Box>
      </Flex>
    )
  }

  const description = getVariantDescription(variant)

  return (
    <Flex flexDirection="column" flexBasis="0%" flexGrow={1} height="100%" overflow="hidden">
      {/* Header region: a top rail (back on the left, action rail on the right), then the
          definition in one column with its targeting below. No borderBottom:
          the command lane below already carries a divider, and the table's own row lines are enough —
          a header border here would double-line the filter tabs (and Releases has none). */}
      <Box className={toneClassName()} flexShrink={0} paddingY={3}>
        {/* container[3] so the header aligns with the table's row content below (the shared Table
            centers rows at container[3]) instead of spreading edge-to-edge on wide screens. */}
        <Container flexBasis="auto" flexGrow={0} flexShrink={0} size={3}>
          {/* paddingX={2} (8px) matches the table's first-column content inset so the back button and
              actions line up with the row content below. */}
          <Box paddingX={2}>
            <VStack gap={4}>
              <Flex alignItems="center" gap={3}>
                <Flex alignItems="center" flexBasis="0%" flexGrow={1}>
                  <DetailBackButton
                    onClick={() => router.navigate({})}
                    testId="back-to-variants-button"
                    text={t('detail.back')}
                  />
                </Flex>
                <Flex
                  data-testid="variant-detail-actions"
                  flexBasis="auto"
                  flexGrow={0}
                  flexShrink={0}
                >
                  <VariantActionRail
                    documentCount={tableRows.length}
                    documentsLoading={documentsLoading}
                    variant={variant}
                  />
                </Flex>
              </Flex>
              {/* One left-aligned column, read top to bottom: the title, when it was created, the
                  description, then the targeting. The document count is on the table's heading below. */}
              <VStack gap={5}>
                <VStack gap={3}>
                  <DetailIdentity
                    title={getVariantTitle(variant)}
                    titleAs="h1"
                    titlePlaceholder={t('overview.table.variant')}
                    titleTestId="variant-title-display"
                  />
                  <Text data-testid="variant-detail-created" muted size={1} as="div" trim={true}>
                    {t('detail.footer.created')}{' '}
                    <RelativeTime minimal time={variant._createdAt} useTemporalPhrase />
                  </Text>
                  {description && (
                    <Box className={descriptionBox}>
                      <Text
                        className={descriptionText}
                        data-testid="variant-description-display"
                        muted
                        size={2}
                        as="div"
                      >
                        {description}
                      </Text>
                    </Box>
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
          </Box>
        </Container>
      </Box>
      <Flex flexDirection="column" flexBasis="0%" flexGrow={1} height="100%" overflow="hidden">
        <Box className={toneClassName()} flexShrink={0} paddingY={2}>
          <Container flexBasis="auto" flexGrow={0} flexShrink={0} size={3}>
            <Box paddingX={2}>
              <Flex alignItems="center" data-testid="variant-documents-heading" gap={2}>
                <Text as="h2" size={1} weight="semibold" trim={true}>
                  {t('detail.documents.title')}
                </Text>
                <Text data-testid="variant-documents-count" muted size={1} trim={true}>
                  {documentsLoading ? '…' : String(tableRows.length)}
                </Text>
              </Flex>
            </Box>
          </Container>
        </Box>
        {variantDocumentsError ? (
          <Box padding={4}>
            <Text muted size={1} as="div" trim={true}>
              {t('detail.documents.error')}
            </Text>
          </Box>
        ) : (
          <VariantDocumentsTable
            emptyState={renderEmptyState}
            loading={documentsLoading}
            rows={tableRows}
            variantId={getVariantId(variant._id)}
          />
        )}
      </Flex>
    </Flex>
  )
}

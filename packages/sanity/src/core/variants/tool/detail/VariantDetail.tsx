import {useTelemetry} from '@sanity/telemetry/react'
import {Card, TabList} from '@sanity/ui'
import {useCallback, useEffect, useMemo, useState} from 'react'
import {useRouter} from 'sanity/router'
import {Text, Container, Flex, Box, VStack} from 'ui5'

import {Tab} from '../../../../ui-components/tab/Tab'
import {DetailBackButton, DetailIdentity} from '../../../components/detailLayout'
import {LoadingBlock} from '../../../components/loadingBlock/LoadingBlock'
import {RelativeTime} from '../../../components/RelativeTime'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {VariantDefinitionOpened} from '../../__telemetry__/variants.telemetry'
import {ConditionMismatchIndicator} from '../../components/ConditionMismatchIndicator'
import {useVariantConditionMismatches, useVariantTypes} from '../../hooks/useVariantConditions'
import {useVariantDefinitionLens} from '../../hooks/useVariantDefinitionLens'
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
import {VariantMissingDocumentsTable} from './VariantMissingDocumentsTable'
import {VariantTargeting, type VariantTargetingCondition} from './VariantTargeting'

type DefinitionHalf = 'present' | 'missing'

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

  // The two halves of the definition: documents with a version for it, and documents of the chosen
  // type without one. `undefined` type = the types that already have a version (see SAPP-4171).
  const [activeHalf, setActiveHalf] = useState<DefinitionHalf>('present')
  const [missingType, setMissingType] = useState<string | undefined>(undefined)
  const definitionLens = useVariantDefinitionLens({
    variantDocumentId: variant?._id,
    types: missingType ? [missingType] : undefined,
  })
  const halfCount = (count: number) => (definitionLens.loading ? '…' : String(count))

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
        <Card borderBottom flex="none" padding={3}>
          <DetailBackButton onClick={() => router.navigate({})} text={t('detail.back')} />
        </Card>
        <Box padding={4}>
          <Card border padding={4} radius={3}>
            <VStack gap={3}>
              <Text size={2} weight="semibold" as="div" trim={true}>
                {t('detail.not-found.title')}
              </Text>
              <Text muted size={1} as="div" trim={true}>
                {t('detail.not-found.description')}
              </Text>
            </VStack>
          </Card>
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
      <Card flex="none" paddingY={3}>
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
                    <Box style={{maxWidth: 560}}>
                      <Text
                        data-testid="variant-description-display"
                        muted
                        size={2}
                        as="div"
                        style={{whiteSpace: 'pre-wrap'}}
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
      </Card>
      <Flex flexDirection="column" flexBasis="0%" flexGrow={1} height="100%" overflow="hidden">
        <Card flex="none" paddingY={2}>
          <Container flexBasis="auto" flexGrow={0} flexShrink={0} size={3}>
            <Box paddingX={2}>
              <TabList gap={1}>
                <Tab
                  aria-controls="variant-documents-half"
                  data-testid="variant-half-tab-present"
                  id="variant-half-tab-present"
                  label={t('detail.half.present', {
                    total: halfCount(definitionLens.present.length),
                  })}
                  onClick={() => setActiveHalf('present')}
                  selected={activeHalf === 'present'}
                />
                <Tab
                  aria-controls="variant-documents-half"
                  data-testid="variant-half-tab-missing"
                  id="variant-half-tab-missing"
                  label={t('detail.half.missing', {
                    total: halfCount(definitionLens.missing.length),
                  })}
                  onClick={() => setActiveHalf('missing')}
                  selected={activeHalf === 'missing'}
                />
              </TabList>
            </Box>
          </Container>
        </Card>
        {activeHalf === 'missing' ? (
          definitionLens.error ? (
            <Box padding={4}>
              <Text muted size={1} as="div" trim={true}>
                {t('detail.missing.error')}
              </Text>
            </Box>
          ) : (
            <VariantMissingDocumentsTable
              hasTypes={definitionLens.loading || definitionLens.types.length > 0}
              loading={definitionLens.loading}
              onSelectType={setMissingType}
              rows={definitionLens.missing}
              selectedType={missingType}
              variant={variant}
            />
          )
        ) : variantDocumentsError ? (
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

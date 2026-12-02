import {DocumentsIcon} from '@sanity/icons/Documents'
import {EditIcon} from '@sanity/icons/Edit'
import {SortIcon} from '@sanity/icons/Sort'
import {UserIcon} from '@sanity/icons/User'
import {useTelemetry} from '@sanity/telemetry/react'
import {Card, Skeleton, TabList} from '@sanity/ui'
import {useEffect, useMemo, useState} from 'react'
import {useRouter} from 'sanity/router'
import {Text, Container, Flex, Box, VStack, Icon} from 'ui5'

import {Tab} from '../../../../ui-components/tab/Tab'
import {
  DetailBackButton,
  DetailIdentity,
  DetailPropertiesPanel,
  type DetailPropertiesSection,
} from '../../../components/detailLayout'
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
import {getVariantConditionIcon} from './variantConditionIcons'
import {VariantDocumentsTable} from './VariantDocumentsTable'
import {VariantMissingDocumentsTable} from './VariantMissingDocumentsTable'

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

  // "Unpublished changes" = document groups that carry a draft version. Counted separately from the
  // total (a group can hold both a published and a draft version), so the two numbers each answer a
  // distinct question — "how many documents" vs "how many have pending changes" — without implying
  // they partition the total.
  const unpublishedCount = useMemo(
    () =>
      tableRows.filter((row) => row.versions.some((version) => version.bundleId === 'drafts'))
        .length,
    [tableRows],
  )

  // Two short, side-by-side panels rather than one tall stacked one: one about the variant
  // definition itself (its targeting conditions + when it was created), one about the documents it
  // holds. Same bordered pattern, split along a semantic seam ("what defines it" vs "what's in it").
  const definitionSections = useMemo<DetailPropertiesSection[]>(() => {
    if (!variant) return []

    const conditionRows =
      variant.conditions.length > 0
        ? variant.conditions.map(({name: key, value}) => {
            // Each targeting dimension gets a recognizable glyph (audience → people, location →
            // pin, …) so a multi-dimension definition reads at a glance.
            const DimensionIcon = getVariantConditionIcon(key)
            const mismatch = conditionMismatches.find((item) => item.key === key)
            return {
              icon: <Icon icon={DimensionIcon} size={1} muted />,
              label: key,
              value: mismatch ? (
                <Flex alignItems="center" gap={2}>
                  <Text size={1} as="div" trim={true}>
                    {value}
                  </Text>
                  <ConditionMismatchIndicator mismatches={[mismatch]} />
                </Flex>
              ) : (
                value
              ),
            }
          })
        : [
            {
              label: '',
              value: (
                <Text muted size={1} as="div" trim={true}>
                  {t('overview.table.no-conditions')}
                </Text>
              ),
            },
          ]

    return [
      {
        title: t('detail.metadata.definition'),
        // Split the conditions into two columns once a definition carries several, so a 5-6 dimension
        // definition reads as a compact block rather than a tall stack — keeping it closer to the
        // fixed-height Details panel beside it. Conditions only: "Created" is provenance, not a
        // targeting condition, so it lives in the Details panel with the other variant-level facts.
        multiColumn: true,
        rows: conditionRows,
      },
    ]
  }, [conditionMismatches, t, variant])

  const documentSections = useMemo<DetailPropertiesSection[]>(() => {
    // While documents are still streaming in, show a skeleton rather than "0" — a literal 0
    // mid-load reads as "empty" when the real count just hasn't arrived yet.
    const countValue = (count: number): React.ReactNode =>
      documentsLoading ? (
        <Skeleton animated radius={1} style={{width: 24, height: 11}} />
      ) : (
        String(count)
      )

    return [
      {
        // "Details" — variant-level facts: document counts plus when it was created. Titled
        // "Details" (not "Documents") because it now holds provenance too, so the count row is
        // labeled "Total documents" to stay unambiguous without the panel title carrying it.
        title: t('detail.metadata.details'),
        rows: [
          {
            icon: <Icon icon={DocumentsIcon} size={1} muted />,
            label: t('detail.metadata.total-documents'),
            value: countValue(tableRows.length),
          },
          {
            icon: <Icon icon={EditIcon} size={1} muted />,
            label: t('detail.metadata.unpublished-changes'),
            value: countValue(unpublishedCount),
          },
          variant &&
            showVariantType && {
              icon: <Icon icon={DocumentsIcon} size={1} muted />,
              label: t('detail.metadata.type'),
              value: getVariantType(variant),
            },
          variant && {
            // Resolution priority — the tiebreaker when several definitions match. Shown here (it is
            // authored in the create/edit dialog) so the detail page reflects the full definition.
            icon: <Icon icon={SortIcon} size={1} muted />,
            label: t('detail.metadata.priority'),
            value: String(variant.priority),
          },
          variant && {
            // A person glyph (not a clock — a clock reads as "time/schedule"). The author identity
            // isn't on the variant document yet, so this shows the relative time for now; wiring the
            // creator's name/avatar is a follow-up.
            icon: <Icon icon={UserIcon} size={1} muted />,
            label: t('detail.footer.created'),
            value: (
              <Text size={1} as="div" trim={true}>
                <RelativeTime minimal time={variant._createdAt} useTemporalPhrase />
              </Text>
            ),
          },
        ],
      },
    ]
  }, [documentsLoading, showVariantType, t, tableRows.length, unpublishedCount, variant])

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
      {/* Header region — the shared detail spine: a top rail (back on the left, action rail on the
          right), then a two-zone body (identity on the left, a bordered properties panel on the
          right). Matches the Releases detail page so the two read as one family. No borderBottom:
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
              <Flex alignItems="flex-start" gap={4} flexWrap="wrap">
                <Box flexBasis="0%" flexGrow={1} style={{minWidth: 280}}>
                  <DetailIdentity
                    description={description || undefined}
                    descriptionTestId="variant-description-display"
                    title={getVariantTitle(variant)}
                    titleAs="h1"
                    titlePlaceholder={t('overview.table.variant')}
                    titleTestId="variant-title-display"
                  />
                </Box>
                {/* Both panels are direct children of the wrapping row (not a nested flex="none"
                    group) so each can wrap onto its own line when the viewport is too narrow to hold
                    them side by side — otherwise the fit-content panels overflow on small screens. */}
                <DetailPropertiesPanel
                  maxWidth={480}
                  sections={definitionSections}
                  testId="variant-detail-definition"
                />
                <DetailPropertiesPanel
                  sections={documentSections}
                  testId="variant-detail-documents"
                />
              </Flex>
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
            loading={documentsLoading}
            rows={tableRows}
            variantId={getVariantId(variant._id)}
          />
        )}
      </Flex>
    </Flex>
  )
}

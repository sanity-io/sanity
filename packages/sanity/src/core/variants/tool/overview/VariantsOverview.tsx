import {AddIcon} from '@sanity/icons/Add'
import {useTelemetry} from '@sanity/telemetry/react'
import {Card, TabList} from '@sanity/ui'
import {useToast} from '@sanity/ui/toast'
import {use, useCallback, useMemo, useState} from 'react'
import {useRouter} from 'sanity/router'
import {Text, Container, Flex, VStack} from 'ui5'

import {Button} from '../../../../ui-components/button/Button'
import {Tab} from '../../../../ui-components/tab/Tab'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {DocumentTable} from '../../../releases/tool/components/Table/DocumentTable'
import {VariantsToolFiltered} from '../../__telemetry__/variants.telemetry'
import {CreateVariantDialog} from '../../components/dialog/CreateVariantDialog'
import {useVariantsMode} from '../../contexts/mode/useVariantsMode'
import {useVariantsUpsell} from '../../contexts/upsell/useVariantsUpsell'
import {useVariantTypes} from '../../hooks/useVariantConditions'
import {useVariantsDocumentCounts} from '../../hooks/useVariantsDocumentCounts'
import {variantsLocaleNamespace} from '../../i18n'
import {useAllVariants} from '../../store/useAllVariants'
import {type SystemVariant} from '../../types'
import {VariantsUpsellPanel} from '../upsell/VariantsUpsellPanel'
import {
  buildConditionFacets,
  filterVariantsForSearch,
  getVariantId,
  variantMatchesConditionFilters,
} from '../util'
import {VariantVersionsView} from '../versions/VariantVersionsView'
import {MigrateVariantConditionsButton} from './MigrateVariantConditionsButton'
import {VariantConditionFilters} from './VariantConditionFilters'
import {VariantMenuButton} from './VariantMenuButton'
import {
  useVariantsBetaFeedback,
  VariantsBetaBanner,
  VariantsFeedbackButton,
  VariantsFeedbackDialog,
} from './VariantsBetaFeedback'
import {VariantsEmptyState} from './VariantsEmptyState'
import {type TableVariant, variantsOverviewColumnDefs} from './VariantsOverviewColumnDefs'

const VARIANT_TABLE_ROW_ID = '_id'
const getRowKey = (variant: TableVariant): string => variant._id
// DocumentTable filters internally per-row; reuse the list matcher on a single-element list so the
// search behaviour stays identical to the previous standalone search box.
const searchPredicate = (variant: TableVariant, term: string): boolean =>
  filterVariantsForSearch([variant], term).length > 0

export function VariantsOverview(): React.JSX.Element {
  const {t} = useTranslation(variantsLocaleNamespace)
  const {t: tStudio} = useTranslation()
  const router = useRouter()
  // Suspends up to the tool's own loading block until the content variants check has answered, so
  // the overview never renders the wrong empty state first
  const mode = use(useVariantsMode())
  const {handleOpenDialog: handleOpenUpsellDialog, upsellDialogOpen} = useVariantsUpsell()
  const toast = useToast()
  const telemetry = useTelemetry()
  const {data: variants, error, loading} = useAllVariants()
  const [isCreateVariantDialogOpen, setIsCreateVariantDialogOpen] = useState(false)
  const [conditionFilters, setConditionFilters] = useState<Record<string, string[]>>({})
  // Definitions (the default) or every version across documents (the Document lens).
  const [view, setView] = useState<'definitions' | 'versions'>('definitions')

  const handleConditionFiltersChange = useCallback(
    (nextFilters: Record<string, string[]>) => {
      setConditionFilters(nextFilters)
      telemetry.log(VariantsToolFiltered, {
        location: 'variants_overview',
        activeFilterCount: Object.values(nextFilters).reduce(
          (count, values) => count + values.length,
          0,
        ),
      })
    },
    [telemetry],
  )
  // Open beta: a banner invites feedback until dismissed, then an icon in the header takes over
  const betaFeedback = useVariantsBetaFeedback()

  const handleCreateVariant = useCallback(() => {
    if (mode === null) {
      // The feature check failed, so whether the plan has variants is unknown: fail closed
      toast.push({
        status: 'error',
        title: tStudio('errors.unable-to-perform-action'),
        closable: true,
      })
      return
    }
    if (mode === 'upsell') {
      handleOpenUpsellDialog('navbar')
      return
    }
    setIsCreateVariantDialogOpen(true)
  }, [handleOpenUpsellDialog, mode, tStudio, toast])

  const handleOnCreateVariant = useCallback(
    (createdVariantId: string) => {
      setIsCreateVariantDialogOpen(false)
      router.navigate({variantId: getVariantId(createdVariantId)})
    },
    [router],
  )

  const variantTypes = useVariantTypes()
  const showTypeColumn = variantTypes.status === 'ready' && variantTypes.types.length > 1
  const columnDefs = useMemo(
    () => variantsOverviewColumnDefs(t, showTypeColumn),
    [showTypeColumn, t],
  )

  const renderRowActions = useCallback(
    ({datum}: {datum: unknown}) => (
      <VariantMenuButton
        documentCount={(datum as TableVariant).documentCount}
        variant={datum as SystemVariant}
      />
    ),
    [],
  )

  const variantsList = useMemo(() => variants ?? [], [variants])
  const {data: documentCounts, error: documentCountsError} = useVariantsDocumentCounts()

  // Facets come from the full list so the dropdown options never shrink as filters are applied.
  const facets = useMemo(() => buildConditionFacets(variantsList), [variantsList])

  // Rows are pre-filtered by the active condition filters; DocumentTable owns the free-text search
  // on top of that via searchPredicate.
  const rows = useMemo(
    () =>
      variantsList
        .filter((variant) => variantMatchesConditionFilters(variant, conditionFilters))
        .map((variant): TableVariant => ({
          ...variant,
          documentCount: documentCounts?.[variant._id] ?? (documentCountsError ? null : undefined),
        })),
    [variantsList, conditionFilters, documentCounts, documentCountsError],
  )

  const hasVariants = variantsList.length > 0
  const needMigrationVariants = useMemo(
    () => variantsList.filter((variant) => variant.needsMigration),
    [variantsList],
  )
  const hasActiveConditionFilters = useMemo(
    () => Object.values(conditionFilters).some((values) => values.length > 0),
    [conditionFilters],
  )

  const createVariantButton = useMemo(
    () => (
      <Button
        disabled={isCreateVariantDialogOpen || upsellDialogOpen}
        icon={AddIcon}
        onClick={handleCreateVariant}
        text={t('overview.action.new-variant')}
      />
    ),
    [handleCreateVariant, isCreateVariantDialogOpen, t, upsellDialogOpen],
  )

  const tableEmptyState = useCallback(() => {
    if (error && !hasVariants) {
      return (
        <Flex
          alignItems="center"
          flexDirection="column"
          gap={3}
          justifyContent="center"
          padding={4}
        >
          <Text muted size={1} as="div" trim={true}>
            {t('overview.error')}
          </Text>
        </Flex>
      )
    }

    if (hasVariants && hasActiveConditionFilters && rows.length === 0) {
      return (
        <Flex
          alignItems="center"
          flexDirection="column"
          gap={3}
          justifyContent="center"
          padding={4}
        >
          <Text data-testid="variants-filter-empty-state" muted size={1} as="div" trim={true}>
            {t('overview.filter.no-matching-definitions')}
          </Text>
        </Flex>
      )
    }

    // Without the feature, definitions that already exist stay listed and editable; only a dataset
    // with none shows the upsell, or the unavailable notice when the check failed
    if (!hasVariants && mode === 'upsell') {
      return <VariantsUpsellPanel />
    }

    if (!hasVariants && mode === null) {
      return (
        <Flex alignItems="center" flexDirection="column" justifyContent="center" padding={4}>
          <Text data-testid="variants-unavailable" muted size={1} as="div" trim={true}>
            {t('unavailable.text')}
          </Text>
        </Flex>
      )
    }

    return <VariantsEmptyState createVariantButton={createVariantButton} />
  }, [createVariantButton, error, hasActiveConditionFilters, hasVariants, mode, rows.length, t])

  return (
    <Flex flexDirection="column" flexBasis="0%" flexGrow={1} height="100%">
      {/* Same container width as the releases document table (`container[3]`), so the page header
          aligns with the table's row content below. */}
      <Container flexBasis="auto" flexGrow={0} flexShrink={0} size={3}>
        <Flex flexDirection="column" paddingX={3}>
          <Card flex="none" paddingBottom={4} paddingTop={5}>
            <Flex alignItems="flex-start" gap={4} justifyContent="space-between">
              <VStack gap={2}>
                <Text as="h1" size={4} weight="bold" trim={true}>
                  {t('overview.title')}
                </Text>
                <Text muted size={1} as="div" trim={true}>
                  {t('overview.description')}
                </Text>
              </VStack>
              <Flex alignItems="center" flexShrink={0} gap={2}>
                {betaFeedback.bannerDismissed && (
                  <VariantsFeedbackButton onClick={betaFeedback.openDialog} />
                )}
                {needMigrationVariants.length > 0 ? (
                  <MigrateVariantConditionsButton variants={needMigrationVariants} />
                ) : (
                  createVariantButton
                )}
              </Flex>
            </Flex>
          </Card>

          {!betaFeedback.bannerDismissed && (
            <VariantsBetaBanner
              onDismiss={betaFeedback.dismissBanner}
              onFeedback={betaFeedback.openDialog}
            />
          )}

          <Card flex="none" paddingBottom={3}>
            <TabList gap={1}>
              <Tab
                aria-controls="variants-overview-view"
                data-testid="variants-view-definitions"
                id="variants-view-definitions"
                label={t('overview.view.definitions')}
                onClick={() => setView('definitions')}
                selected={view === 'definitions'}
              />
              <Tab
                aria-controls="variants-overview-view"
                data-testid="variants-view-versions"
                id="variants-view-versions"
                label={t('overview.view.versions')}
                onClick={() => setView('versions')}
                selected={view === 'versions'}
              />
            </TabList>
          </Card>

          {error && view === 'definitions' && (
            <Card flex="none" marginBottom={4} padding={3} tone="critical">
              <Text size={1} as="div" trim={true} tone="critical">
                {t('overview.error')}
              </Text>
            </Card>
          )}
        </Flex>
      </Container>

      {/* Shared DocumentTable — the same table the release and variant detail surfaces use: search in
          the command lane and per-row actions. (Multi-select is supported by the component but not
          wired here yet — bulk operations ship separately once transactional batching lands.) */}
      <Flex
        aria-labelledby={
          view === 'versions' ? 'variants-view-versions' : 'variants-view-definitions'
        }
        flexBasis="0%"
        flexDirection="column"
        flexGrow={1}
        id="variants-overview-view"
        role="tabpanel"
        style={{minHeight: 0}}
      >
        {view === 'versions' ? (
          <VariantVersionsView />
        ) : (
          <DocumentTable<TableVariant>
            alwaysShowCommandLane
            columnDefs={columnDefs}
            // Reserve the bordered filter group's height so selecting rows (which swaps in the shorter
            // bulk toolbar) never shifts the table.
            commandLaneMinHeight={47}
            emptyState={tableEmptyState}
            filterTabs={
              // VariantConditionFilters renders nothing when there are no condition facets; passing the
              // element unconditionally would still read as "tabs present" to DocumentTable and strand a
              // fixed-width search with an empty gutter. Omit it so the search lane fills the row.
              facets.length > 0 ? (
                <VariantConditionFilters
                  facets={facets}
                  onChange={handleConditionFiltersChange}
                  value={conditionFilters}
                />
              ) : undefined
            }
            filterTabsScroll={false}
            getRowKey={getRowKey}
            id="variant-definitions-table"
            loading={loading}
            rowActions={renderRowActions}
            rowId={VARIANT_TABLE_ROW_ID}
            rows={rows}
            searchPlaceholder={tStudio('variants.definitions.search.placeholder')}
            searchPredicate={searchPredicate}
          />
        )}
      </Flex>

      {isCreateVariantDialogOpen && (
        <CreateVariantDialog
          location="variants_overview"
          onCancel={() => setIsCreateVariantDialogOpen(false)}
          onSubmit={handleOnCreateVariant}
        />
      )}

      {betaFeedback.dialogOpen && <VariantsFeedbackDialog onClose={betaFeedback.closeDialog} />}
    </Flex>
  )
}

import {type ReleaseDocument, type ReleaseType} from '@sanity/client'
import {Card} from '@sanity/ui'
import {type JSX, type RefObject, useMemo} from 'react'
import {styled} from 'styled-components'
import {Box, Spinner, Flex, Text, VStack} from 'ui5'

import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {CreateReleaseMenuItem} from '../../../releases/components/CreateReleaseMenuItem'
import {useActiveReleases} from '../../../releases/store/useActiveReleases'
import {LATEST, PUBLISHED} from '../../../releases/util/const'
import {getReleaseIdFromReleaseDocumentId} from '../../../releases/util/getReleaseIdFromReleaseDocumentId'
import {useAgentBundles} from '../../../store/agent/useAgentBundles'
import {useWorkspace} from '../../../studio/workspace'
import {isCardinalityOneRelease} from '../../../util/releaseUtils'
import {type ReleasesNavMenuItemPropsGetter} from '../../types'
import {FilterNoMatches} from '../FilterNoMatches'
import {MenuSectionDivider} from '../MenuSectionDivider'
import {AgentBundleMenuItem} from './AgentBundleMenuItem'
import {ReleasesMenuLabelIndicator} from './ReleasesLayerIndicator'
import {getRangePosition, ReleasesMenuItem, type LayerRange} from './ReleasesMenuItem'
import {ReleaseTypeMenuSection} from './ReleaseTypeMenuSection'
import {ScheduledDraftsMenuItem} from './ScheduledDraftsMenuItem'
import {type ScrollElement} from './useScrollIndicatorVisibility'
import {
  NewVariantDefinitionMenuItem,
  ViewVariantDefinitionsMenuItem,
} from './VariantDefinitionMenuItems'
import {ViewContentReleasesMenuItem} from './ViewContentReleasesMenuItem'

const orderedReleaseTypes: ReleaseType[] = ['asap', 'scheduled', 'undecided']

const StickyCard = styled(Card)`
  position: sticky;
  z-index: 2;
  background: var(--card-bg-color);
`

const StickyTopCard = styled(StickyCard)`
  top: 0;
`

const StickyBottomCard = styled(StickyCard)`
  bottom: 0;
`

function matchesPerspectiveFilter(label: string, normalizedQuery: string): boolean {
  return label.toLowerCase().includes(normalizedQuery)
}

export function ReleasesList({
  areReleasesEnabled,
  setScrollContainer,
  isRangeVisible,
  selectedPerspectiveName,
  handleOpenBundleDialog,
  scrollElementRef,
  menuItemProps,
  onNavigateToRelease,
  variantsEnabled = false,
  filterQuery = '',
  section = 'all',
  hideNoMatches = false,
}: {
  areReleasesEnabled: boolean
  setScrollContainer: (el: HTMLElement | null) => void
  isRangeVisible: boolean
  selectedPerspectiveName: string | undefined
  handleOpenBundleDialog: () => void
  scrollElementRef: RefObject<ScrollElement>
  menuItemProps?: ReleasesNavMenuItemPropsGetter
  /** Called when a release's detail link is followed. Without it, releases have no link. */
  onNavigateToRelease?: () => void
  /** The variants beta's layout: rules between groups and a leading icon column. */
  variantsEnabled?: boolean
  filterQuery?: string
  /**
   * Which part of the list to show: everything, only Published and Drafts (the menu's first view,
   * where releases sit behind their summary row), or only the releases (the release view).
   */
  section?: 'all' | 'system' | 'releases'
  /** Leaves out the "no matches" note, when other results (variants) show below the list. */
  hideNoMatches?: boolean
}): JSX.Element {
  const {t} = useTranslation()
  const {loading, data: allReleases} = useActiveReleases()
  const {bundles: agentBundles} = useAgentBundles()
  const normalizedQuery = filterQuery.trim().toLowerCase()
  const isFiltering = normalizedQuery.length > 0

  const releases = useMemo(
    () => allReleases.filter((release) => !isCardinalityOneRelease(release)),
    [allReleases],
  )

  const {
    document: {
      drafts: {enabled: isDraftModelEnabled},
    },
  } = useWorkspace()

  const untitledRelease = t('release.placeholder-untitled-release')
  const visibleReleases = useMemo(() => {
    if (!isFiltering) return releases

    return releases.filter((release) =>
      matchesPerspectiveFilter(release.metadata?.title || untitledRelease, normalizedQuery),
    )
  }, [isFiltering, normalizedQuery, releases, untitledRelease])

  const sortedReleaseTypeReleases = useMemo(
    () =>
      orderedReleaseTypes.reduce<Record<ReleaseType, ReleaseDocument[]>>(
        (ReleaseTypeReleases, releaseType) => ({
          ...ReleaseTypeReleases,
          [releaseType]: visibleReleases.filter(
            ({metadata}) => metadata.releaseType === releaseType,
          ),
        }),
        {} as Record<ReleaseType, ReleaseDocument[]>,
      ),
    [visibleReleases],
  )

  const range: LayerRange = useMemo(() => {
    const isDraftsPerspective = typeof selectedPerspectiveName === 'undefined'
    let lastIndex = isDraftsPerspective ? 1 : 0

    const systemStack = [PUBLISHED, isDraftModelEnabled ? LATEST : []].flat()
    const {asap, scheduled} = sortedReleaseTypeReleases

    const offsets = {
      asap: systemStack.length,
      scheduled: systemStack.length + asap.length,
      undecided: systemStack.length + asap.length + scheduled.length,
    }

    const adjustIndexForReleaseType = (type: ReleaseType) => {
      const groupSubsetReleases = sortedReleaseTypeReleases[type]
      const offset = offsets[type]

      groupSubsetReleases.forEach((release, groupReleaseIndex) => {
        const index = offset + groupReleaseIndex

        if (selectedPerspectiveName === getReleaseIdFromReleaseDocumentId(release._id)) {
          lastIndex = index
        }
      })
    }

    orderedReleaseTypes.forEach(adjustIndexForReleaseType)

    return {
      lastIndex,
      offsets,
    }
  }, [isDraftModelEnabled, selectedPerspectiveName, sortedReleaseTypeReleases])

  if (loading) {
    return (
      <Flex padding={4} justifyContent="center" data-testid="spinner">
        <Spinner
          style={{
            color: 'var(--sui-foreground-low)',
          }}
        />
      </Flex>
    )
  }

  const showStackLine = !isFiltering
  const showSystem = section !== 'releases'
  const showReleases = areReleasesEnabled && section !== 'system'
  const showPublished =
    showSystem &&
    (!isFiltering || matchesPerspectiveFilter(t('release.navbar.published'), normalizedQuery))
  const showDrafts =
    showSystem &&
    isDraftModelEnabled &&
    (!isFiltering || matchesPerspectiveFilter(t('release.navbar.drafts'), normalizedQuery))
  const showAgentBundle =
    showSystem &&
    Boolean(agentBundles[0]) &&
    (!isFiltering ||
      matchesPerspectiveFilter(t('version.agent-bundle.proposed-changes'), normalizedQuery))
  const rangePosition = (index: number) =>
    showStackLine && isRangeVisible ? getRangePosition(range, index) : undefined
  const hasReleaseMatches = orderedReleaseTypes.some(
    (releaseType) => sortedReleaseTypeReleases[releaseType].length > 0,
  )
  const hasMatches =
    showPublished || showDrafts || showAgentBundle || (showReleases && hasReleaseMatches)

  if (isFiltering && !hasMatches) {
    if (hideNoMatches) return <></>
    return <FilterNoMatches filter={filterQuery.trim()} variantsEnabled={variantsEnabled} />
  }

  // Rules go between groups, never after the last one. The pinned groups carry their own, so it
  // stays with them while the releases scroll under them: the header's below it when releases
  // follow, the footer's above it. A scrolling group draws one above itself unless it comes first
  // or right below the header.
  const showTop = showPublished || showDrafts
  const firstReleaseType = showReleases
    ? orderedReleaseTypes.find((releaseType) => sortedReleaseTypeReleases[releaseType].length > 0)
    : undefined
  const shownReleaseCount = orderedReleaseTypes.reduce(
    (count, releaseType) => count + sortedReleaseTypeReleases[releaseType].length,
    0,
  )
  const hasScrollingGroups =
    variantsEnabled && (Boolean(showAgentBundle && agentBundles[0]) || Boolean(firstReleaseType))

  return (
    // With variants the footer sits below this list, so the last group's 4px plus these 4px keep
    // the rows 8px from the list's end
    <Card radius={3} paddingBottom={variantsEnabled ? 1 : 0}>
      {showTop && (
        <StickyTopCard
          // Without variants, Published and Drafts stay pinned above the releases, as on main. With
          // variants the whole list is one scroll: they scroll with the rest.
          data-menu-pinned={variantsEnabled ? undefined : 'top'}
          style={variantsEnabled ? {position: 'static'} : undefined}
          borderBottom={!variantsEnabled}
          padding={variantsEnabled ? undefined : 1}
          paddingX={variantsEnabled ? 2 : undefined}
          paddingY={variantsEnabled ? 1 : undefined}
        >
          <VStack gap={1}>
            {showPublished && (
              <ReleasesMenuItem
                rangePosition={rangePosition(0)}
                release={PUBLISHED}
                menuItemProps={menuItemProps}
                joinsSectionBelow={!showAgentBundle}
              />
            )}
            {showDrafts && (
              <ReleasesMenuItem
                rangePosition={rangePosition(1)}
                release={LATEST}
                menuItemProps={menuItemProps}
                joinsSectionBelow={!showAgentBundle}
              />
            )}
          </VStack>
          {hasScrollingGroups && <MenuSectionDivider placement="end" />}
        </StickyTopCard>
      )}
      {showAgentBundle && agentBundles[0] && (
        <Card
          borderBottom={!variantsEnabled}
          padding={variantsEnabled ? undefined : 1}
          paddingX={variantsEnabled ? 2 : undefined}
          paddingY={variantsEnabled ? 1 : undefined}
        >
          <VStack gap={1}>
            <AgentBundleMenuItem bundle={agentBundles[0]} variantsEnabled={variantsEnabled} />
          </VStack>
        </Card>
      )}
      {showReleases && (
        <VStack ref={setScrollContainer} data-ui="scroll-wrapper">
          {variantsEnabled && firstReleaseType && section !== 'releases' && (
            // One heading names the section; the release types below it are its subtitles
            <Box paddingX={2} paddingTop={1} data-testid="releases-menu-section-heading">
              {showAgentBundle && agentBundles[0] && <MenuSectionDivider placement="start" />}
              <ReleasesMenuLabelIndicator
                $withinRange={showStackLine && range.lastIndex >= range.offsets[firstReleaseType]}
                paddingTop={2}
              >
                <Flex alignItems="center" gap={2}>
                  <Text size={1} weight="medium" as="div" trim>
                    {t('release.menu.section-releases')}
                  </Text>
                  <Text muted size={1} as="div" trim>
                    {shownReleaseCount}
                  </Text>
                </Flex>
              </ReleasesMenuLabelIndicator>
            </Box>
          )}
          {orderedReleaseTypes.map((releaseType) => (
            <ReleaseTypeMenuSection
              key={releaseType}
              releaseType={releaseType}
              releases={sortedReleaseTypeReleases[releaseType]}
              range={range}
              currentGlobalBundleMenuItemRef={scrollElementRef}
              menuItemProps={menuItemProps}
              onNavigateToRelease={onNavigateToRelease}
              // With variants the types are subtitles of the Releases heading, without rules
              // between them
              showDivider={false}
              variantsEnabled={variantsEnabled}
              showStackLine={showStackLine}
            />
          ))}
        </VStack>
      )}
      {/* With variants the menu renders the footer itself, below this list's scroll */}
      {!isFiltering && !variantsEnabled && (
        <StickyBottomCard
          data-menu-pinned="bottom"
          borderTop
          paddingX={2}
          paddingTop={1}
          paddingBottom={1}
        >
          <ReleasesMenuFooterItems
            areReleasesEnabled={areReleasesEnabled}
            handleOpenBundleDialog={handleOpenBundleDialog}
          />
        </StickyBottomCard>
      )}
    </Card>
  )
}

/**
 * The footer rows: the links first (View scheduled drafts, View content releases, and with
 * `onCreateVariantDefinition` View variant definitions), then the actions that create something
 * (New release, and New variant definition). With variant definitions listed, a divider sets the
 * links apart from the actions; without them the rows are main's.
 */
function ReleasesMenuFooterItems(props: {
  areReleasesEnabled: boolean
  handleOpenBundleDialog: () => void
  onCreateVariantDefinition?: () => void
  variantsEnabled?: boolean
}) {
  const {
    areReleasesEnabled,
    handleOpenBundleDialog,
    onCreateVariantDefinition,
    variantsEnabled = false,
  } = props
  const {t} = useTranslation()
  const showVariantDefinitions = variantsEnabled && Boolean(onCreateVariantDefinition)
  return (
    <VStack gap={1}>
      <ScheduledDraftsMenuItem
        text={variantsEnabled ? t('release.menu.scheduled-drafts-variants') : undefined}
      />
      {areReleasesEnabled && (
        <ViewContentReleasesMenuItem
          text={variantsEnabled ? t('release.menu.view-releases-variants') : undefined}
        />
      )}
      {showVariantDefinitions && <ViewVariantDefinitionsMenuItem />}
      {showVariantDefinitions && <MenuSectionDivider placement="start" />}
      {areReleasesEnabled && <CreateReleaseMenuItem onCreateRelease={handleOpenBundleDialog} />}
      {variantsEnabled && onCreateVariantDefinition && (
        <NewVariantDefinitionMenuItem onCreate={onCreateVariantDefinition} />
      )}
    </VStack>
  )
}

/**
 * The variants beta's menu footer, below the list's scroll rather than in it: the actions stay in
 * view however far the list scrolls, and the menu grows by their height instead of the list
 * giving its room to them. 8px below the last row: the menu's bottom inset.
 *
 * @internal
 */
export function ReleasesMenuFooter(props: {
  areReleasesEnabled: boolean
  handleOpenBundleDialog: () => void
  /** Opens the create variant definition dialog; adds the variant definition rows. */
  onCreateVariantDefinition?: () => void
}) {
  return (
    <Box flexShrink={0} paddingX={2} paddingTop={1} paddingBottom={2}>
      <MenuSectionDivider placement="start" />
      <ReleasesMenuFooterItems {...props} variantsEnabled />
    </Box>
  )
}

import {HStack} from '@astryxdesign/core/HStack'
import {Spinner} from '@astryxdesign/core/Spinner'
import {VStack} from '@astryxdesign/core/VStack'
import {type ReleaseDocument, type ReleaseType} from '@sanity/client'
import * as stylex from '@stylexjs/stylex'
import {type JSX, type RefObject, useMemo} from 'react'

import {StudioCard} from '../../../astryx'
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
import {getRangePosition, ReleasesMenuItem, type LayerRange} from './ReleasesMenuItem'
import {ReleaseTypeMenuSection} from './ReleaseTypeMenuSection'
import {ScheduledDraftsMenuItem} from './ScheduledDraftsMenuItem'
import {type ScrollElement} from './useScrollIndicatorVisibility'
import {ViewContentReleasesMenuItem} from './ViewContentReleasesMenuItem'

const orderedReleaseTypes: ReleaseType[] = ['asap', 'scheduled', 'undecided']

const styles = stylex.create({
  // A pinned group stays in view while the releases scroll under it
  sticky: {
    backgroundColor: 'var(--card-bg-color)',
    position: 'sticky',
    zIndex: 2,
  },
  top: {
    top: 0,
  },
  bottom: {
    bottom: 0,
  },
  classicGroup: {
    padding: 4,
  },
  variantsGroup: {
    paddingBlock: 4,
    paddingInline: 8,
  },
  borderBottom: {
    borderBottomColor: 'var(--card-border-color)',
    borderBottomStyle: 'solid',
    borderBottomWidth: 1,
  },
  borderTop: {
    borderTopColor: 'var(--card-border-color)',
    borderTopStyle: 'solid',
    borderTopWidth: 1,
  },
  bottomVariants: {
    paddingBlockEnd: 8,
    paddingBlockStart: 4,
    paddingInline: 8,
  },
  bottomClassic: {
    paddingBlockEnd: 4,
    paddingBlockStart: 4,
    paddingInline: 8,
  },
  root: {
    borderRadius: 12,
  },
  // Without the pinned footer, the last group's 4px plus these 4px keep the rows 8px from the
  // menu's bottom edge
  rootPadded: {
    paddingBottom: 4,
  },
  spinner: {
    justifyContent: 'center',
    padding: 20,
  },
})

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
      <HStack data-testid="spinner" xstyle={styles.spinner}>
        <Spinner shade="subtle" />
      </HStack>
    )
  }

  const showStackLine = !isFiltering
  const showPublished =
    !isFiltering || matchesPerspectiveFilter(t('release.navbar.published'), normalizedQuery)
  const showDrafts =
    isDraftModelEnabled &&
    (!isFiltering || matchesPerspectiveFilter(t('release.navbar.drafts'), normalizedQuery))
  const showAgentBundle =
    Boolean(agentBundles[0]) &&
    (!isFiltering ||
      matchesPerspectiveFilter(t('version.agent-bundle.proposed-changes'), normalizedQuery))
  const rangePosition = (index: number) =>
    showStackLine && isRangeVisible ? getRangePosition(range, index) : undefined
  const hasReleaseMatches = orderedReleaseTypes.some(
    (releaseType) => sortedReleaseTypeReleases[releaseType].length > 0,
  )
  const hasMatches =
    showPublished || showDrafts || showAgentBundle || (areReleasesEnabled && hasReleaseMatches)

  if (isFiltering && !hasMatches) {
    return <FilterNoMatches filter={filterQuery.trim()} variantsEnabled={variantsEnabled} />
  }

  // Rules go between groups, never after the last one. The pinned groups carry their own, so it
  // stays with them while the releases scroll under them: the header's below it when releases
  // follow, the footer's above it. A scrolling group draws one above itself unless it comes first
  // or right below the header.
  const showTop = showPublished || showDrafts
  const showBottom = !isFiltering
  const firstReleaseType = areReleasesEnabled
    ? orderedReleaseTypes.find((releaseType) => sortedReleaseTypeReleases[releaseType].length > 0)
    : undefined
  const hasScrollingGroups =
    variantsEnabled && (Boolean(showAgentBundle && agentBundles[0]) || Boolean(firstReleaseType))

  return (
    // Without the pinned footer, the last group's 4px plus these 4px keep the rows 8px from the
    // menu's bottom edge
    <StudioCard
      radius={3}
      xstyle={[styles.root, variantsEnabled && !showBottom && styles.rootPadded]}
    >
      {showTop && (
        <StudioCard
          data-menu-pinned="top"
          xstyle={[
            styles.sticky,
            styles.top,
            variantsEnabled ? styles.variantsGroup : styles.classicGroup,
            !variantsEnabled && styles.borderBottom,
          ]}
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
        </StudioCard>
      )}
      {showAgentBundle && agentBundles[0] && (
        <StudioCard
          xstyle={[
            variantsEnabled ? styles.variantsGroup : styles.classicGroup,
            !variantsEnabled && styles.borderBottom,
          ]}
        >
          <VStack gap={1}>
            <AgentBundleMenuItem bundle={agentBundles[0]} variantsEnabled={variantsEnabled} />
          </VStack>
        </StudioCard>
      )}
      {areReleasesEnabled && (
        <VStack ref={setScrollContainer} data-ui="scroll-wrapper">
          {orderedReleaseTypes.map((releaseType) => (
            <ReleaseTypeMenuSection
              key={releaseType}
              releaseType={releaseType}
              releases={sortedReleaseTypeReleases[releaseType]}
              range={range}
              currentGlobalBundleMenuItemRef={scrollElementRef}
              menuItemProps={menuItemProps}
              onNavigateToRelease={onNavigateToRelease}
              showDivider={
                variantsEnabled &&
                (Boolean(showAgentBundle && agentBundles[0]) || releaseType !== firstReleaseType)
              }
              variantsEnabled={variantsEnabled}
              showStackLine={showStackLine}
            />
          ))}
        </VStack>
      )}
      {!isFiltering && (
        // 8px below the last row: the menu's bottom inset
        <StudioCard
          data-menu-pinned="bottom"
          xstyle={[
            styles.sticky,
            styles.bottom,
            variantsEnabled ? styles.bottomVariants : styles.bottomClassic,
            !variantsEnabled && styles.borderTop,
          ]}
        >
          {variantsEnabled && <MenuSectionDivider placement="start" />}
          <VStack gap={1}>
            <ScheduledDraftsMenuItem
              text={variantsEnabled ? t('release.menu.scheduled-drafts-variants') : undefined}
            />
            {areReleasesEnabled && (
              <>
                <ViewContentReleasesMenuItem
                  text={variantsEnabled ? t('release.menu.view-releases-variants') : undefined}
                />
                <CreateReleaseMenuItem onCreateRelease={handleOpenBundleDialog} />
              </>
            )}
          </VStack>
        </StudioCard>
      )}
    </StudioCard>
  )
}

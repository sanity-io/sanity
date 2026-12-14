import {HStack} from '@astryxdesign/core/HStack'
import {Skeleton} from '@astryxdesign/core/Skeleton'
import {TabList} from '@astryxdesign/core/TabList'
import {VStack} from '@astryxdesign/core/VStack'
import {type ReleaseState} from '@sanity/client'
import * as stylex from '@stylexjs/stylex'
import {useMemo} from 'react'

import {Tab} from '../../../../../ui-components/tab/Tab'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {releasesLocaleNamespace} from '../../../i18n'
import {containerStyles} from '../../components/containerStyles'
import {
  countDocumentsByAction,
  type DocumentFilterType,
  FILTER_TAB_CONFIGS,
  type FilterTabConfig,
} from '../releaseDocumentActions'
import {type DocumentInRelease} from '../types'

const layout = stylex.create({
  padding12: {padding: 12},
})

// Each tab reports its own click, so the list's change callback has nothing to add
const NOOP = () => {}

interface ReleaseDocumentFilterTabsProps {
  documents: DocumentInRelease[]
  releaseState: ReleaseState
  isLoading?: boolean
  activeFilter: DocumentFilterType
  onFilterChange: (filter: DocumentFilterType) => void
  /** Render just the tabs (no Container/padding) for hosting inside the shared table command lane. */
  inline?: boolean
}

export function ReleaseDocumentFilterTabs({
  documents,
  releaseState,
  isLoading = false,
  activeFilter,
  onFilterChange,
  inline = false,
}: ReleaseDocumentFilterTabsProps) {
  const {t} = useTranslation(releasesLocaleNamespace)

  // Hide filter tabs for archived and published releases (early return for perf)
  if (releaseState === 'archived' || releaseState === 'published') {
    return null
  }

  if (isLoading) {
    const skeletons = (
      <HStack align="center" gap={2}>
        {FILTER_TAB_CONFIGS.filter((config) => config.key !== 'errors').map((config) => (
          <Skeleton
            data-ui="Skeleton"
            height={32}
            key={`loading-skeleton-${config.key}`}
            radius={2}
            width={70}
          />
        ))}
      </HStack>
    )
    if (inline) return skeletons
    return (
      <VStack xstyle={containerStyles.size3}>
        <div {...stylex.props(layout.padding12)}>{skeletons}</div>
      </VStack>
    )
  }

  if (documents.length === 0) {
    return null
  }

  return (
    <ReleaseDocumentFilterTabsInner
      documents={documents}
      activeFilter={activeFilter}
      inline={inline}
      onFilterChange={onFilterChange}
      t={t}
    />
  )
}

interface ReleaseDocumentFilterTabsInnerProps {
  documents: DocumentInRelease[]
  activeFilter: DocumentFilterType
  onFilterChange: (filter: DocumentFilterType) => void
  inline: boolean
  t: ReturnType<typeof useTranslation>['t']
}

function ReleaseDocumentFilterTabsInner({
  documents,
  activeFilter,
  onFilterChange,
  inline,
  t,
}: ReleaseDocumentFilterTabsInnerProps) {
  const counts = useMemo(() => countDocumentsByAction(documents), [documents])

  const getTabLabel = (config: FilterTabConfig): string => {
    const label = t(config.labelKey)
    if (config.key === 'all') {
      return label
    }
    const count = counts[config.key]
    return `${label} (${count})`
  }

  const getTabTone = (config: FilterTabConfig): 'default' | 'positive' | 'caution' | 'critical' => {
    // Errors tab always uses critical tone for visibility (both selected and unselected)
    if (config.key === 'errors') {
      return 'critical'
    }
    // Only apply action-specific tones when selected
    if (activeFilter === config.key) {
      return config.tone
    }
    return 'default'
  }

  const tabList = (
    <TabList role="tablist" value={`filter-tab-${activeFilter}`} onChange={NOOP}>
      {FILTER_TAB_CONFIGS.map((config) => {
        const isSelected = activeFilter === config.key

        // Hide tabs with zero counts (except "All")
        if (config.key !== 'all' && counts[config.key] === 0) {
          return null
        }

        return (
          <Tab
            key={config.key}
            id={`filter-tab-${config.key}`}
            aria-controls="document-table-card"
            label={getTabLabel(config)}
            onClick={() => onFilterChange(config.key)}
            selected={isSelected}
            tone={getTabTone(config)}
          />
        )
      })}
    </TabList>
  )

  // Inline: bare tabs for the shared table's command lane (the lane supplies container + padding).
  if (inline) return tabList

  return (
    <VStack xstyle={containerStyles.size3}>
      <div {...stylex.props(layout.padding12)}>{tabList}</div>
    </VStack>
  )
}

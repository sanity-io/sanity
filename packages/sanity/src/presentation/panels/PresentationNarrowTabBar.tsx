import {TabList} from '@astryxdesign/core/TabList'
import {Card} from '@sanity/ui'
import {type FunctionComponent, useMemo} from 'react'
import {useTranslation} from 'sanity/i18n'
import {Flex} from 'ui5'

import {Tab} from '../../ui-components/tab/Tab'
import {presentationLocaleNamespace} from '../i18n'
import {getPresentationPanelHtmlId, type PresentationLayoutTab} from './presentationLayoutTab'

// Each tab reports its own click, so the list's change callback has nothing to add
const NOOP = () => {}

interface PresentationNarrowTabBarProps {
  activeTab: PresentationLayoutTab
  documentPanelOpen: boolean
  navigatorEnabled: boolean
  onTabChange: (tab: PresentationLayoutTab) => void
}

/**
 * Tab bar shown above the panels at narrow viewports to switch between panes one at a time.
 *
 * @internal
 */
export const PresentationNarrowTabBar: FunctionComponent<PresentationNarrowTabBarProps> =
  function PresentationNarrowTabBar(props) {
    const {activeTab, documentPanelOpen, navigatorEnabled, onTabChange} = props
    const {t} = useTranslation(presentationLocaleNamespace)

    const tabs = useMemo<{id: PresentationLayoutTab; label: string}[]>(() => {
      const orderedTabs: {id: PresentationLayoutTab; label: string}[] = [
        {id: 'preview', label: t('narrow-tabs.preview-tab.label')},
      ]
      if (navigatorEnabled) {
        orderedTabs.push({id: 'navigator', label: t('narrow-tabs.navigator-tab.label')})
      }
      if (documentPanelOpen) {
        orderedTabs.push({id: 'content', label: t('narrow-tabs.content-tab.label')})
      }
      return orderedTabs
    }, [documentPanelOpen, navigatorEnabled, t])

    return (
      <Card borderBottom paddingX={2} paddingY={1}>
        {/* Center the tab group within the bar rather than letting it sit against the left edge. */}
        <Flex justifyContent="center">
          <TabList role="tablist" value={`presentation-narrow-tab-${activeTab}`} onChange={NOOP}>
            {tabs.map((tab) => (
              <Tab
                key={tab.id}
                aria-controls={getPresentationPanelHtmlId(tab.id)}
                id={`presentation-narrow-tab-${tab.id}`}
                label={tab.label}
                onClick={() => onTabChange(tab.id)}
                selected={activeTab === tab.id}
              />
            ))}
          </TabList>
        </Flex>
      </Card>
    )
  }

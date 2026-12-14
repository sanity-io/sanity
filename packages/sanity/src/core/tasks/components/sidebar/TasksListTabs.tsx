import {TabList} from '@astryxdesign/core/TabList'
import {useCallback, useMemo} from 'react'

import {Tab} from '../../../../ui-components/tab/Tab'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {type SidebarTabsIds} from '../../context/navigation/types'
import {tasksLocaleNamespace} from '../../i18n'

const NOOP = () => {}

interface TasksListTabsProps {
  activeTabId: string
  onChange: (id: SidebarTabsIds) => void
}

interface TasksListTab {
  id: SidebarTabsIds
  label: string
}

/**
 * @internal
 */
export function TasksListTabs({activeTabId, onChange}: TasksListTabsProps) {
  const {t} = useTranslation(tasksLocaleNamespace)

  const tabs: TasksListTab[] = useMemo(
    () => [
      {
        id: 'assigned',
        label: t('tab.assigned.label'),
      },
      {
        id: 'subscribed',
        label: t('tab.subscribed.label'),
      },
      {
        id: 'document',
        label: t('tab.document.label'),
      },
    ],
    [t],
  )

  const handleTabChange = useCallback(
    (tab: TasksListTab) => {
      onChange(tab.id)
    },
    [onChange],
  )

  return (
    // Each tab reports the change through its own `onClick`
    <TabList layout="fill" role="tablist" value={`${activeTabId}-tab`} onChange={NOOP}>
      {tabs.map((tab) => (
        <Tab
          key={`${tab.id}-tab`}
          aria-controls={`${tab.id}-panel`}
          id={`${tab.id}-tab`}
          label={tab.label}
          onClick={() => handleTabChange(tab)}
        />
      ))}
    </TabList>
  )
}

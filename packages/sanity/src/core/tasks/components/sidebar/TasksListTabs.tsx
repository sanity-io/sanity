import * as stylex from '@stylexjs/stylex'
import {useCallback, useMemo} from 'react'

import {TabList, Text} from '../../../../kit'
import {Tab} from '../../../../ui-components/tab/Tab'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {type SidebarTabsIds} from '../../context/navigation/types'
import {tasksLocaleNamespace} from '../../i18n'

const styles = stylex.create({
  list: {
    marginLeft: '-0.5em',
    justifyContent: 'space-between',
    display: 'flex',
  },
})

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
    <TabList gap={2} xstyle={styles.list}>
      {tabs.map((tab) => (
        <Tab
          key={`${tab.id}-tab`}
          aria-controls={`${tab.id}-panel`}
          id={`${tab.id}-tab`}
          onClick={() => handleTabChange(tab)}
          selected={tab.id === activeTabId}
        >
          <Text size={1} weight="medium" as="div" trim={true}>
            {tab.label}
          </Text>
        </Tab>
      ))}
    </TabList>
  )
}

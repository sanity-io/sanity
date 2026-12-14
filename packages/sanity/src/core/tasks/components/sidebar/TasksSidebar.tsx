import {Card, Text} from '@sanity/ui'
import * as stylex from '@stylexjs/stylex'
import {use, useCallback, useMemo} from 'react'
import {Spinner, Flex} from 'ui5'

import {specificity} from '../../../../kit/specificity.stylex'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {useCurrentUser} from '../../../store/user/hooks'
import {useTasksMode} from '../../context/enabled/useTasksMode'
import {useTasksNavigation} from '../../context/navigation/useTasksNavigation'
import {useTasks} from '../../context/tasks/useTasks'
import {tasksLocaleNamespace} from '../../i18n'
import {TasksFormBuilder} from '../form/tasksFormBuilder/TasksFormBuilder'
import {getTargetDocumentId} from '../form/utils'
import {TasksList} from '../list/TasksList'
import {TasksUpsellPanel} from '../upsell/TasksUpsellPanel'
import {TasksListTabs} from './TasksListTabs'
import {TasksSidebarHeader} from './TasksSidebarHeader'

const fadeIn = stylex.keyframes({
  from: {opacity: 0},
  to: {opacity: 1},
})

const styles = stylex.create({
  // Card also receives `flex={1}`; both rules set the same value, and Card never sets
  // `flex-direction`, so a plain class is enough.
  rootCard: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: '0%',
    flexDirection: 'column',
    // Set by `TasksStudioActiveToolLayout` unless the sidebar was already open when it mounted
    animationName: {'default': null, ':is([data-tasks-sidebar-fade-in] *)': fadeIn},
    animationDuration: '0.2s',
    animationTimingFunction: 'ease-out',
  },
  headerStack: {
    borderBottomWidth: 1,
    borderBottomStyle: 'solid',
    borderBottomColor: 'var(--card-border-color)',
  },
  contentFlex: {
    // The ui5 Flex also gets `overflow="auto"` (`.sui-overflow-auto`, in the static ui5 sheet), so
    // these win over it.
    overflowY: {default: null, [specificity.outrank]: 'scroll'},
    overflowX: {default: null, [specificity.outrank]: 'hidden'},
  },
})

/**
 * @internal
 */
export function TasksStudioSidebar() {
  const mode = use(useTasksMode())
  const {activeDocument, data, isLoading} = useTasks()
  const {state, setActiveTab, setViewMode} = useTasksNavigation()
  const {activeTabId, viewMode, selectedTask} = state
  const currentUser = useCurrentUser()
  const {t} = useTranslation(tasksLocaleNamespace)

  const onTaskSelect = useCallback((id: string) => setViewMode({type: 'edit', id}), [setViewMode])

  const filteredList = data.filter((item) => {
    if (!item.createdByUser) return false
    if (activeTabId === 'assigned') {
      return item.assignedTo === currentUser?.id
    }
    if (activeTabId === 'subscribed') {
      return currentUser?.id && item.subscribers?.includes(currentUser.id)
    }
    if (activeTabId === 'document') {
      return (
        activeDocument?.documentId && getTargetDocumentId(item.target) === activeDocument.documentId
      )
    }
    return false
  })

  const content = useMemo(() => {
    if (mode === null) {
      // The feature check failed, so whether the plan has tasks is unknown: fail closed, like a
      // failed check disables comments
      return (
        <Text muted size={1}>
          {t('panel.unavailable.text')}
        </Text>
      )
    }

    if (viewMode !== 'list') {
      return <TasksFormBuilder key={selectedTask} />
    }

    if (isLoading) {
      return (
        <Flex alignItems="center" justifyContent="center">
          <Spinner />
        </Flex>
      )
    }

    return (
      <>
        {mode === 'upsell' && <TasksUpsellPanel />}
        <TasksList items={filteredList} onTaskSelect={onTaskSelect} />
      </>
    )
  }, [filteredList, isLoading, onTaskSelect, selectedTask, viewMode, mode, t])

  return (
    <Card
      className={stylex.props(styles.rootCard).className}
      display="flex"
      height="fill"
      flex={1}
      overflow="hidden"
    >
      <Flex
        className={stylex.props(styles.headerStack).className}
        gap={3}
        padding={3}
        flexDirection="column"
      >
        <TasksSidebarHeader items={filteredList} />
        {mode !== null && viewMode === 'list' && !isLoading && (
          <TasksListTabs activeTabId={activeTabId} onChange={setActiveTab} />
        )}
      </Flex>

      <Flex
        className={stylex.props(styles.contentFlex).className}
        flexDirection="column"
        flexBasis="0%"
        flexGrow={1}
        overflow="auto"
        padding={3}
        paddingTop={4}
        paddingX={4}
      >
        {content}
      </Flex>
    </Card>
  )
}

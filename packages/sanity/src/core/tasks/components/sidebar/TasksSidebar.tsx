import {HStack} from '@astryxdesign/core/HStack'
import {Spinner} from '@astryxdesign/core/Spinner'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {use, useCallback, useMemo} from 'react'

import {StudioCard} from '../../../astryx'
import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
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
  root: {
    display: 'flex',
    flex: 1,
    flexDirection: 'column',
    height: '100%',
  },
  fadeIn: {
    animationDuration: '0.2s',
    animationName: fadeIn,
    animationTimingFunction: 'ease-out',
  },
  header: {
    borderBottomWidth: 1,
    borderBottomStyle: 'solid',
    borderBottomColor: 'var(--card-border-color)',
  },
  content: {
    flexBasis: '0%',
    flexGrow: 1,
    overflowX: 'hidden',
    overflowY: 'scroll',
  },
})

/**
 * @internal
 */
export function TasksStudioSidebar(props: {
  /** Fades the sidebar in, for a sidebar that opens while the studio is already showing. */
  fadeIn?: boolean
}) {
  const {fadeIn: shouldFadeIn = false} = props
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
        <TextWithTone tone="neutral" muted size={1}>
          {t('panel.unavailable.text')}
        </TextWithTone>
      )
    }

    if (viewMode !== 'list') {
      return <TasksFormBuilder key={selectedTask} />
    }

    if (isLoading) {
      return (
        <HStack align="center" justify="center">
          <Spinner shade="subtle" />
        </HStack>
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
    <StudioCard overflow="hidden" xstyle={[styles.root, shouldFadeIn && styles.fadeIn]}>
      <VStack gap={3} padding={3} xstyle={styles.header}>
        <TasksSidebarHeader items={filteredList} />
        {mode !== null && viewMode === 'list' && !isLoading && (
          <TasksListTabs activeTabId={activeTabId} onChange={setActiveTab} />
        )}
      </VStack>

      <VStack paddingBlockEnd={3} paddingBlockStart={5} paddingInline={5} xstyle={styles.content}>
        {content}
      </VStack>
    </StudioCard>
  )
}

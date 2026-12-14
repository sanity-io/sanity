import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {VStack} from '@astryxdesign/core/VStack'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import * as stylex from '@stylexjs/stylex'
import {Fragment, useMemo, useState} from 'react'

import {MenuDivider} from '../../../../ui-components/menu/MenuDivider'
import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {TASK_STATUS} from '../../constants/TaskStatus'
import {type TaskDocument, type TaskStatus} from '../../types'
import {EmptyStatusListState, EmptyTasksListState} from './EmptyStates'
import {TasksListItem} from './TasksListItem'

const EMPTY_ARRAY: [] = []

const getLabelForStatus = (status: string) => {
  const statusConfig = TASK_STATUS.find((item) => item.value === status)
  return statusConfig?.title
}

const styles = stylex.create({
  details: {
    display: 'flex',
    flexDirection: 'column',
  },
  summary: {
    '::-webkit-details-marker': {display: 'none'},
    'listStyle': 'none',
    'paddingBlock': 4,
  },
  icon: {
    transform: 'rotate(-90deg)',
    transitionDuration: '0.2s',
    transitionProperty: 'transform',
  },
  iconOpen: {
    transform: 'rotate(0)',
  },
  items: {
    marginTop: 12,
  },
  grow: {
    flexBasis: '0%',
    flexGrow: 1,
  },
})

interface TaskListProps {
  status: TaskStatus
  tasks: TaskDocument[]
  onTaskSelect: (id: string) => void
}

function TaskList(props: TaskListProps) {
  const {status, tasks, onTaskSelect} = props

  const [isOpen, setIsOpen] = useState(status === 'open')

  return (
    <details
      {...stylex.props(styles.details)}
      onToggle={(event) => setIsOpen(event.currentTarget.open)}
      open={status === 'open'}
    >
      <summary {...stylex.props(styles.summary)}>
        <HStack align="center" gap={1} paddingBlock={1}>
          <TextWithTone tone="neutral" muted size={1} weight="medium">
            {getLabelForStatus(status)}
          </TextWithTone>
          <Icon
            color="secondary"
            data-ui="summary-icon"
            icon={ChevronDownIcon}
            size="sm"
            xstyle={[styles.icon, isOpen && styles.iconOpen]}
          />
        </HStack>
      </summary>

      <VStack gap={5} paddingBlockEnd={8} xstyle={styles.items}>
        {tasks?.length > 0 ? (
          tasks.map((task, index) => {
            const showDivider = index < tasks.length - 1

            return (
              <Fragment key={task._id}>
                <TasksListItem
                  documentId={task._id}
                  title={task.title}
                  dueBy={task.dueBy}
                  assignedTo={task.assignedTo}
                  target={task.target}
                  onSelect={() => onTaskSelect(task._id)}
                  status={task.status}
                />

                {showDivider && <MenuDivider />}
              </Fragment>
            )
          })
        ) : (
          <EmptyStatusListState status={status} />
        )}
      </VStack>
    </details>
  )
}

interface TasksListProps {
  onTaskSelect: (id: string) => void
  items: TaskDocument[]
}

/**
 * @internal
 */
export function TasksList(props: TasksListProps) {
  const {items = EMPTY_ARRAY, onTaskSelect} = props

  const tasksByStatus = useMemo(
    () =>
      items.reduce((acc: Record<string, TaskDocument[]>, task) => {
        if (!acc[task.status]) {
          acc[task.status] = []
        }
        acc[task.status].push(task)
        return acc
      }, {}),
    [items],
  )

  const hasOpenTasks = tasksByStatus.open?.length > 0
  const hasClosedTasks = tasksByStatus.closed?.length > 0

  return (
    <VStack gap={5} xstyle={styles.grow}>
      {!hasOpenTasks && !hasClosedTasks ? (
        <EmptyTasksListState />
      ) : (
        <>
          <TaskList status="open" tasks={tasksByStatus.open} onTaskSelect={onTaskSelect} />

          <TaskList status="closed" tasks={tasksByStatus.closed} onTaskSelect={onTaskSelect} />
        </>
      )}
    </VStack>
  )
}

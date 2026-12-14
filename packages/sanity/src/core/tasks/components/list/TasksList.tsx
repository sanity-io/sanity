import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import * as stylex from '@stylexjs/stylex'
import {Fragment, useMemo} from 'react'

import {Box, Flex, Icon, Text} from '../../../../kit'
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
  summary: {
    'listStyle': 'none',
    '::-webkit-details-marker': {display: 'none'},
  },
  // The list grows to fill the sidebar but never below its content, so the sidebar scrolls it. The
  // kit's boxes have no minimum height, where v4's `min-height: auto` kept a flex item from shrinking
  // below its content.
  list: {
    minHeight: 'auto',
  },
  divider: {
    backgroundColor: 'var(--card-hairline-soft-color)',
    borderWidth: 0,
    height: 1,
    margin: 0,
  },
  summaryIcon: {
    transition: 'transform 0.2s',
    transform: {'default': 'rotate(-90deg)', ':is(details[open] *)': 'rotate(0)'},
  },
})

interface TaskListProps {
  status: TaskStatus
  tasks: TaskDocument[]
  onTaskSelect: (id: string) => void
}

function TaskList(props: TaskListProps) {
  const {status, tasks, onTaskSelect} = props

  return (
    <Flex as="details" flexDirection="column" open={status === 'open'}>
      <Box as="summary" paddingY={1} xstyle={styles.summary}>
        <Flex alignItems="center" gap={1} paddingY={1}>
          <Text size={1} weight="medium" muted as="div" trim={true}>
            {getLabelForStatus(status)}
          </Text>
          <Icon
            icon={ChevronDownIcon}
            muted
            size={1}
            data-ui="summary-icon"
            trim
            xstyle={styles.summaryIcon}
          />
        </Flex>
      </Box>

      <Flex gap={4} marginTop={3} paddingBottom={5} flexDirection="column">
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

                {showDivider && <hr data-ui="MenuDivider" {...stylex.props(styles.divider)} />}
              </Fragment>
            )
          })
        ) : (
          <EmptyStatusListState status={status} />
        )}
      </Flex>
    </Flex>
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
    <Flex gap={4} flexBasis="0%" flexGrow={1} flexDirection="column" xstyle={styles.list}>
      {!hasOpenTasks && !hasClosedTasks ? (
        <EmptyTasksListState />
      ) : (
        <>
          <TaskList status="open" tasks={tasksByStatus.open} onTaskSelect={onTaskSelect} />

          <TaskList status="closed" tasks={tasksByStatus.closed} onTaskSelect={onTaskSelect} />
        </>
      )}
    </Flex>
  )
}

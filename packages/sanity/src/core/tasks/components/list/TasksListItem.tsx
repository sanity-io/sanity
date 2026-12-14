import * as stylex from '@stylexjs/stylex'
import {isThisISOWeek} from 'date-fns/isThisISOWeek'
import {isToday} from 'date-fns/isToday'
import {useMemo} from 'react'

import {Box, Button, Card, Flex, Text, VStack} from '../../../../kit'
import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {useDateTimeFormat, type UseDateTimeFormatOptions} from '../../../hooks/useDateTimeFormat'
import {type TaskDocument} from '../../types'
import {TasksUserAvatar} from '../TasksUserAvatar'
import {DocumentPreview} from './DocumentPreview'
import {TasksStatus} from './TasksStatus'

const styles = stylex.create({
  titleButton: {
    width: '100%',
    maxWidth: '100%',
  },
  // Lets the title shrink and show its ellipsis in a narrow sidebar
  titleText: {
    minWidth: 0,
  },
  taskDetailsRoot: {
    /* Checkbox width is 17px and first row gap is 12px. */
    marginLeft: 29,
  },
})

interface TasksListItemProps extends Pick<
  TaskDocument,
  'title' | 'assignedTo' | 'dueBy' | 'target' | 'status'
> {
  documentId: string
  onSelect: () => void
}

function getTargetDocumentMeta(target?: TaskDocument['target']) {
  if (!target?.document?._ref) {
    return undefined
  }

  return {
    _ref: target?.document._ref,
    _type: target?.documentType,
  }
}
const FULL_DATE_FORMAT_OPTIONS: UseDateTimeFormatOptions = {
  dateStyle: 'medium',
  timeZone: 'UTC',
}
const MONTH_AND_DAY_FORMAT_OPTIONS: UseDateTimeFormatOptions = {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
}
const DAY_FORMAT_OPTIONS: UseDateTimeFormatOptions = {
  weekday: 'long',
  timeZone: 'UTC',
}
function TaskDueDate({dueBy}: {dueBy: string}) {
  const fullDateFormatter = useDateTimeFormat(FULL_DATE_FORMAT_OPTIONS)
  const monthAndDayFormatter = useDateTimeFormat(MONTH_AND_DAY_FORMAT_OPTIONS)
  const dayFormatter = useDateTimeFormat(DAY_FORMAT_OPTIONS)

  const dateOptions = useMemo(() => {
    const date = new Date(dueBy)
    return {
      fullDate: fullDateFormatter.format(date),
      monthAndDay: monthAndDayFormatter.format(date),
      day: dayFormatter.format(date),
      isDueByToday: isToday(date),
      isDueThisWeek: isThisISOWeek(date),
    }
  }, [dayFormatter, dueBy, fullDateFormatter, monthAndDayFormatter])
  const {fullDate, monthAndDay, day, isDueByToday, isDueThisWeek} = dateOptions

  return (
    <Tooltip content={fullDate}>
      <Card tone={isDueByToday ? 'critical' : 'transparent'} padding={1} radius={2}>
        <Flex alignItems="center" gap={2}>
          <Text
            as="time"
            size={1}
            dateTime={dueBy}
            muted
            trim={true}
            tone={isDueByToday ? 'critical' : undefined}
          >
            {isDueByToday ? 'Today' : isDueThisWeek ? day : monthAndDay}
          </Text>
        </Flex>
      </Card>
    </Tooltip>
  )
}

export function TasksListItem(props: TasksListItemProps) {
  const {assignedTo, title, dueBy, target, onSelect, documentId, status} = props
  const targetDocument = useMemo(() => getTargetDocumentMeta(target), [target])

  return (
    <VStack gap={3} data-testid="tasks-list-item">
      <Flex alignItems="center" gap={1}>
        <Box>
          <TasksStatus documentId={documentId} status={status} title={title} />
        </Box>

        <Flex flexBasis="0%" flexGrow={1}>
          <Button
            xstyle={styles.titleButton}
            onClick={onSelect}
            mode="bleed"
            padding={2}
            justify="flex-start"
          >
            <Text
              size={1}
              truncate={1}
              weight="semibold"
              as="div"
              trim={true}
              xstyle={styles.titleText}
            >
              {title || 'Untitled'}
            </Text>
          </Button>
        </Flex>

        <TasksUserAvatar user={assignedTo ? {id: assignedTo} : undefined} withTooltip />
      </Flex>

      {(dueBy || targetDocument) && (
        <Flex xstyle={styles.taskDetailsRoot} alignItems="center" gap={2} paddingX={0}>
          {dueBy && <TaskDueDate dueBy={dueBy} />}

          {targetDocument && (
            <Box marginLeft={1}>
              <DocumentPreview
                documentId={targetDocument._ref}
                documentType={targetDocument._type}
              />
            </Box>
          )}
        </Flex>
      )}
    </VStack>
  )
}

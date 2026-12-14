import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {isThisISOWeek} from 'date-fns/isThisISOWeek'
import {isToday} from 'date-fns/isToday'
import {useMemo} from 'react'

import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {StudioCard} from '../../../astryx'
import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {useDateTimeFormat, type UseDateTimeFormatOptions} from '../../../hooks/useDateTimeFormat'
import {type TaskDocument} from '../../types'
import {TasksUserAvatar} from '../TasksUserAvatar'
import {DocumentPreview} from './DocumentPreview'
import {TasksStatus} from './TasksStatus'

const styles = stylex.create({
  titleButton: {
    appearance: 'none',
    backgroundColor: {
      'default': 'transparent',
      ':hover': semantic['--sanity-color-bleed-default-hovered-bg'],
      ':active': semantic['--sanity-color-bleed-default-pressed-bg'],
    },
    borderRadius: primitives['--sanity-radius-2'],
    borderWidth: 0,
    boxShadow: {
      'default': null,
      ':focus-visible': `inset 0 0 0 ${semantic['--sanity-focus-ring-width']} ${semantic['--sanity-color-focus-ring']}`,
    },
    boxSizing: 'border-box',
    color: semantic['--sanity-color-bleed-default-enabled-fg'],
    cursor: 'default',
    font: 'inherit',
    margin: 0,
    maxWidth: '100%',
    minWidth: 0,
    outline: 'none',
    padding: primitives['--sanity-space-2'],
    textAlign: 'start',
    width: '100%',
  },
  titleRow: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  // Checkbox width is 17px and first row gap is 12px.
  details: {
    marginLeft: 29,
  },
  target: {
    marginLeft: 4,
  },
  dueTime: {
    color: 'var(--card-muted-fg-color)',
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
      <StudioCard tone={isDueByToday ? 'critical' : 'transparent'} padding={1} radius={2}>
        <HStack align="center" gap={2}>
          <time dateTime={dueBy}>
            <Text as="span" color="inherit" hasCapsize type="supporting" xstyle={styles.dueTime}>
              {isDueByToday ? 'Today' : isDueThisWeek ? day : monthAndDay}
            </Text>
          </time>
        </HStack>
      </StudioCard>
    </Tooltip>
  )
}

export function TasksListItem(props: TasksListItemProps) {
  const {assignedTo, title, dueBy, target, onSelect, documentId, status} = props
  const targetDocument = useMemo(() => getTargetDocumentMeta(target), [target])

  return (
    <VStack gap={3} data-testid="tasks-list-item">
      <HStack align="center" gap={1}>
        <div>
          <TasksStatus documentId={documentId} status={status} />
        </div>

        <HStack xstyle={styles.titleRow}>
          <button {...stylex.props(styles.titleButton)} onClick={onSelect} type="button">
            <TextWithTone tone="neutral" size={1} truncate weight="semibold">
              {title || 'Untitled'}
            </TextWithTone>
          </button>
        </HStack>

        <TasksUserAvatar user={assignedTo ? {id: assignedTo} : undefined} withTooltip />
      </HStack>

      {(dueBy || targetDocument) && (
        <HStack align="center" gap={2} paddingInline={0} xstyle={styles.details}>
          {dueBy && <TaskDueDate dueBy={dueBy} />}

          {targetDocument && (
            <div {...stylex.props(styles.target)}>
              <DocumentPreview
                documentId={targetDocument._ref}
                documentType={targetDocument._type}
              />
            </div>
          )}
        </HStack>
      )}
    </VStack>
  )
}

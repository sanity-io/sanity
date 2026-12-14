import {CalendarIcon} from '@sanity/icons/Calendar'
import {CircleIcon} from '@sanity/icons/Circle'
import {EditIcon} from '@sanity/icons/Edit'
import {LinkIcon} from '@sanity/icons/Link'
import {UserIcon} from '@sanity/icons/User'
import * as stylex from '@stylexjs/stylex'
import {type ComponentPropsWithRef, type ReactNode} from 'react'
import {IntentLink} from 'sanity/router'

import {sx, TextSkeleton} from '../../../../../kit'
import {useDateTimeFormat, type UseDateTimeFormatOptions} from '../../../../hooks/useDateTimeFormat'
import {type RelativeTimeOptions, useRelativeTime} from '../../../../hooks/useRelativeTime'
import {useSchema} from '../../../../hooks/useSchema'
import {getDefaultVariant} from '../../../../perspective/getDefaultVariant'
import {usePerspective} from '../../../../perspective/usePerspective'
import {useUser} from '../../../../store/user/hooks'
import {TASK_STATUS} from '../../../constants/TaskStatus'
import {useDocumentPreviewValues} from '../../../hooks/useDocumentPreviewValues'
import {type TaskTarget} from '../../../types'
import {type FieldChange} from './parseTransactions'

const DATE_FORMAT_OPTIONS: UseDateTimeFormatOptions = {
  month: 'long',
  day: '2-digit',
  minute: '2-digit',
  hour: '2-digit',
  second: '2-digit',
}

const RELATIVE_TIME_OPTIONS: RelativeTimeOptions = {
  minimal: true,
  useTemporalPhrase: true,
}

const styles = stylex.create({
  strong: {
    fontWeight: 600,
  },
  noWrap: {
    whiteSpace: 'nowrap',
  },
  skeleton: {
    width: '15ch',
  },
  link: {
    color: 'inherit',
    textDecorationLine: 'underline',
    textUnderlineOffset: 1,
    fontWeight: 600,
  },
})

function Strong({children}: {children?: ReactNode}) {
  return <strong {...stylex.props(styles.strong)}>{children}</strong>
}

/** Takes every prop of a `span`, so a tooltip can use it as its reference element. */
export function NoWrap(props: ComponentPropsWithRef<'span'>) {
  const {className, style, ...rest} = props
  return <span {...rest} {...sx(styles.noWrap, className, style)} />
}

export function useUpdatedTimeAgo(timestamp: string) {
  const date = new Date(timestamp)
  const dateFormatter = useDateTimeFormat(DATE_FORMAT_OPTIONS)
  const formattedDate = dateFormatter.format(date)

  const updatedTimeAgo = useRelativeTime(date || '', RELATIVE_TIME_OPTIONS)

  return {timeAgo: updatedTimeAgo, formattedDate}
}

export function UserName({userId}: {userId: string}) {
  const [user, isLoading] = useUser(userId)
  return isLoading ? (
    <TextSkeleton xstyle={styles.skeleton} />
  ) : (
    <Strong>{user?.displayName}</Strong>
  )
}

const DUE_BY_DATE_OPTIONS: UseDateTimeFormatOptions = {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
}

function DueByChange({date}: {date: string}) {
  const dueBy = new Date(date)
  const dateFormatter = useDateTimeFormat(DUE_BY_DATE_OPTIONS)
  const formattedDate = dateFormatter.format(dueBy)

  return (
    <Strong>
      <NoWrap>{formattedDate}</NoWrap>
    </Strong>
  )
}

function TargetContentChange({target}: {target: TaskTarget}) {
  const schema = useSchema()
  const documentId = target.document._ref
  const documentType = target.documentType
  const documentSchema = schema.get(documentType)
  const {perspectiveStack, selectedVariantNames} = usePerspective()
  const selectedVariantName = getDefaultVariant(selectedVariantNames)
  const {isLoading, value} = useDocumentPreviewValues({
    documentId,
    documentType,
    perspectiveStack,
    variant: selectedVariantName,
  })

  if (isLoading) {
    return <TextSkeleton xstyle={styles.skeleton} />
  }
  if (!documentSchema) {
    return null
  }

  return (
    <span>
      <IntentLink
        intent="edit"
        params={{id: documentId, type: documentType}}
        {...stylex.props(styles.link)}
      >
        {value?.title}
      </IntentLink>
    </span>
  )
}

export function getChangeDetails(activity: FieldChange): {
  text: string
  icon: React.JSX.Element
  changeTo?: React.JSX.Element
} {
  switch (activity.field) {
    case 'status': {
      const statusTitle = TASK_STATUS.find((s) => s.value === activity.to)?.title
      return {
        text: 'changed status to',
        icon: TASK_STATUS.find((s) => s.value === activity.to)?.icon || <CircleIcon />,
        changeTo: <Strong>{statusTitle}</Strong>,
      }
    }
    case 'target':
      if (!activity.to)
        return {
          text: 'removed target content',
          icon: <LinkIcon />,
          changeTo: undefined,
        }
      return {
        text: 'set target content to',
        icon: <LinkIcon />,
        changeTo: <TargetContentChange target={activity.to} />,
      }
    case 'dueBy':
      if (!activity.from) {
        return {
          text: 'set the due date to',
          icon: <CalendarIcon />,
          changeTo: <DueByChange date={activity.to} />,
        }
      }
      if (!activity.to) {
        return {
          text: 'removed the due date',
          icon: <CalendarIcon />,
          changeTo: undefined,
        }
      }
      return {
        text: 'changed the due date to',
        icon: <CalendarIcon />,
        changeTo: <DueByChange date={activity.to} />,
      }
    case 'assignedTo':
      if (!activity.to) {
        return {
          text: 'unassigned this task',
          icon: <UserIcon />,
          changeTo: undefined,
        }
      }
      return {
        text: 'assigned to',
        icon: <UserIcon />,
        changeTo: <UserName userId={activity.to} />,
      }
    case 'description':
      return {
        text: 'updated the task description',
        icon: <EditIcon />,
        changeTo: undefined,
      }
    case 'title':
      return {
        text: 'updated the task title',
        icon: <EditIcon />,
        changeTo: undefined,
      }
    default:
      return {
        text: '',
        icon: <CircleIcon />,
      }
  }
}

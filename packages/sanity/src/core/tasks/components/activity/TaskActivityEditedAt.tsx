import {HStack} from '@astryxdesign/core/HStack'
import * as stylex from '@stylexjs/stylex'
import {memo} from 'react'

import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {getChangeDetails, NoWrap, UserName, useUpdatedTimeAgo} from './helpers'
import {type FieldChange} from './helpers/parseTransactions'

const styles = stylex.create({
  icon: {
    color: 'var(--card-muted-fg-color)',
    fontSize: 16,
    lineHeight: 0,
    marginLeft: 4,
    marginRight: 16,
    marginTop: 1,
  },
})

interface EditedAtProps {
  activity: FieldChange
}

export const EditedAt = memo(
  function EditedAt(props: EditedAtProps) {
    const {activity} = props
    const {formattedDate, timeAgo} = useUpdatedTimeAgo(activity.timestamp)
    const {icon, text, changeTo} = getChangeDetails(activity)

    return (
      <HStack gap={1}>
        <span {...stylex.props(styles.icon)}>{icon}</span>
        <TextWithTone tone="neutral" muted size={1}>
          <UserName userId={activity.author} /> {text} {changeTo} •{' '}
          <Tooltip content={formattedDate} placement="top-end">
            <NoWrap>
              <time dateTime={formattedDate}>{timeAgo}</time>
            </NoWrap>
          </Tooltip>
        </TextWithTone>
      </HStack>
    )
  },
  (prevProps, nextProps) => {
    return prevProps.activity.timestamp === nextProps.activity.timestamp
  },
)

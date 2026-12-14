import {type MouseEvent, useCallback} from 'react'
import {type DocumentGroupEvent} from 'sanity'
import {useTranslation} from 'sanity/i18n'
import {Box, Flex} from '@sanity/ui'

import {Event} from '../../../../../core/field/diff/components/Event'
import {
  isDeleteDocumentGroupEvent,
  isDeleteDocumentVersionEvent,
  isScheduleDocumentVersionEvent,
  isUnpublishDocumentEvent,
  isUnscheduleDocumentVersionEvent,
} from '../../../../../core/store/events/types'
import {SelectableCard} from '../../../../../ui-components/selectableCard/SelectableCard'
import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'

export interface TimelineItemProps {
  event: DocumentGroupEvent
  isSelected: boolean
  onSelect: (chunk: DocumentGroupEvent) => void
  optionsMenu?: React.ReactNode
}

const getIsSelectable = (event: DocumentGroupEvent) => {
  return (
    !isDeleteDocumentVersionEvent(event) &&
    !isDeleteDocumentGroupEvent(event) &&
    !isUnpublishDocumentEvent(event) &&
    !isScheduleDocumentVersionEvent(event) &&
    !isUnscheduleDocumentVersionEvent(event)
  )
}

export function EventTimelineItem({event, isSelected, onSelect, optionsMenu}: TimelineItemProps) {
  const {t} = useTranslation('studio')
  const isSelectable = getIsSelectable(event)
  const handleClick = useCallback(
    (evt: MouseEvent<HTMLElement>) => {
      evt.preventDefault()
      evt.stopPropagation()

      if (isSelectable) {
        onSelect(event)
      }
    },
    [onSelect, event, isSelectable],
  )
  const itemProps = {
    'onClick': handleClick,
    'padding': 2,
    'radius': 2,
    'width': '100%',
    'data-ui': 'timelineItem',
    'data-testid': 'timeline-item-button',
    'data-chunk-timestamp': event.timestamp,
  } as const

  return (
    <Flex gap={1}>
      <Tooltip content={isSelectable ? '' : t('changes.not-selectable')} disabled={isSelectable}>
        {isSelectable ? (
          <SelectableCard {...itemProps} pressed={isSelected}>
            <Event event={event} showChangesBy="tooltip" />
          </SelectableCard>
        ) : (
          <Box {...itemProps} tone="default">
            <Event event={event} showChangesBy="tooltip" />
          </Box>
        )}
      </Tooltip>
      {optionsMenu}
    </Flex>
  )
}

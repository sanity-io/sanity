import {HStack} from '@astryxdesign/core/HStack'
import * as stylex from '@stylexjs/stylex'
import {type MouseEvent, useCallback} from 'react'
import {type DocumentGroupEvent} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {StudioCard} from '../../../../../core/astryx'
import {Event} from '../../../../../core/field/diff/components/Event'
import {
  isDeleteDocumentGroupEvent,
  isDeleteDocumentVersionEvent,
  isScheduleDocumentVersionEvent,
  isUnpublishDocumentEvent,
  isUnscheduleDocumentVersionEvent,
} from '../../../../../core/store/events/types'
import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'

const layoutStyles = stylex.create({
  card: {
    width: '100%',
  },
})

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
    (evt: MouseEvent<HTMLDivElement>) => {
      evt.preventDefault()
      evt.stopPropagation()

      if (isSelectable) {
        onSelect(event)
      }
    },
    [onSelect, event, isSelectable],
  )
  return (
    <HStack gap={1}>
      <Tooltip content={isSelectable ? '' : t('changes.not-selectable')} disabled={isSelectable}>
        <StudioCard
          as={isSelectable ? 'button' : 'div'}
          onClick={handleClick}
          padding={2}
          pressed={isSelected}
          radius={2}
          data-ui="timelineItem"
          data-testid="timeline-item-button"
          data-chunk-timestamp={event.timestamp}
          style={{cursor: isSelectable ? 'pointer' : 'default'}}
          xstyle={layoutStyles.card}
        >
          <Event event={event} showChangesBy="tooltip" />
        </StudioCard>
      </Tooltip>
      {optionsMenu}
    </HStack>
  )
}

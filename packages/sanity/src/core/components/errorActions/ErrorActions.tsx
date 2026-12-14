import {SyncIcon} from '@sanity/icons/Sync'
import {Flex} from '@sanity/ui'
import {type ComponentProps, type ComponentType, useCallback, useState} from 'react'

import {Button} from '../../../ui-components/button/Button'
import {ErrorDetailsDialog} from './ErrorDetailsDialog'
import {strings} from './strings'

/**
 * @internal
 */
export interface ErrorActionsProps extends Pick<ComponentProps<typeof Button>, 'size'> {
  error: unknown
  eventId?: string | null
  onRetry?: () => void
  isRetrying?: boolean
}

/**
 * @internal
 */
export const ErrorActions: ComponentType<ErrorActionsProps> = ({
  error,
  eventId,
  onRetry,
  isRetrying,
  size,
}) => {
  const [detailsOpen, setDetailsOpen] = useState(false)
  const openDetails = useCallback(() => setDetailsOpen(true), [])
  const closeDetails = useCallback(() => setDetailsOpen(false), [])

  return (
    <Flex alignItems="center" flexWrap="wrap" gap={3}>
      {onRetry && (
        <Button
          disabled={isRetrying}
          loading={isRetrying}
          onClick={onRetry}
          text={strings['retry.title']}
          tone="primary"
          icon={SyncIcon}
          size={size}
        />
      )}
      <Button
        onClick={openDetails}
        text={strings['view-error-details.title']}
        tone="default"
        mode="ghost"
        size={size}
      />
      {detailsOpen && <ErrorDetailsDialog error={error} eventId={eventId} onClose={closeDetails} />}
    </Flex>
  )
}

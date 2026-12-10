import {type Path} from '@sanity/types'
import {type ReactNode, useMemo, useState} from 'react'
import {ReviewChangesContext} from 'sanity/_singletons'

import {ScrollContainer} from '../../components/scroll/scrollContainer'
import {ChangeIndicatorsTracker} from '../tracker'
import {ConnectorsOverlay} from './ConnectorsOverlay'

/** @internal */
export interface ChangeConnectorRootProps {
  children: ReactNode
  className?: string
  isReviewChangesOpen: boolean
  onOpenReviewChanges: () => void
  onSetFocus: (path: Path) => void
  /**
   * Whether connectors are drawn from the form to the panel beside it. Defaults to
   * `isReviewChangesOpen`; set it when another panel reports change targets.
   */
  showConnectors?: boolean
}

/** @internal */
export function ChangeConnectorRoot({
  children,
  className,
  isReviewChangesOpen,
  onOpenReviewChanges,
  onSetFocus,
  showConnectors = isReviewChangesOpen,
  ...restProps
}: ChangeConnectorRootProps) {
  const [rootElement, setRootElement] = useState<HTMLDivElement | null>()

  const contextValue = useMemo(
    () => ({
      isReviewChangesOpen,
      onOpenReviewChanges,
      onSetFocus,
    }),
    [isReviewChangesOpen, onOpenReviewChanges, onSetFocus],
  )

  return (
    <ReviewChangesContext.Provider value={contextValue}>
      <ChangeIndicatorsTracker>
        <ScrollContainer {...restProps} ref={setRootElement} className={className}>
          {children}
          {rootElement && (
            <ConnectorsOverlay
              rootElement={rootElement}
              onSetFocus={onSetFocus}
              showConnectors={showConnectors}
            />
          )}
        </ScrollContainer>
      </ChangeIndicatorsTracker>
    </ReviewChangesContext.Provider>
  )
}

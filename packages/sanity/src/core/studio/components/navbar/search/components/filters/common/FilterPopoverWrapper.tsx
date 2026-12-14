import {HStack} from '@astryxdesign/core/HStack'
import * as stylex from '@stylexjs/stylex'
import {isHotkey} from 'is-hotkey-esm'
import {type ReactNode, useCallback, useEffect, useState} from 'react'
import FocusLock from 'react-focus-lock'

import {LayerProvider, StudioCard, useGlobalKeyDown, useLayer} from '../../../../../../../astryx'
import {POPOVER_INPUT_PADDING, POPOVER_RADIUS, POPOVER_VERTICAL_MARGIN} from '../../../constants'

interface FilterPopoverWrapperProps {
  anchorElement?: HTMLElement | null
  children?: ReactNode
  onClose: () => void
}

const isEscape = isHotkey('escape')

const MAX_HEIGHT = 500 // px

const styles = stylex.create({
  card: {
    display: 'flex',
    zIndex: 1,
  },
})

/**
 * The surface of a filter popover. It is a layer of its own, so the search behind it leaves Escape
 * and a press outside alone while it is open.
 */
export function FilterPopoverWrapper(props: FilterPopoverWrapperProps) {
  return (
    <LayerProvider>
      <FilterPopoverSurface {...props} />
    </LayerProvider>
  )
}

function FilterPopoverSurface({anchorElement, children, onClose}: FilterPopoverWrapperProps) {
  const {isTopLayer} = useLayer()

  const handleGlobalKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (isEscape(event) && isTopLayer) {
        onClose()
      }
    },
    [isTopLayer, onClose],
  )

  useGlobalKeyDown(handleGlobalKeyDown)

  const popoverOffset = usePopoverOffset(anchorElement || null)

  return (
    <FocusLock autoFocus={false} returnFocus>
      <StudioCard
        overflow="hidden"
        radius={POPOVER_RADIUS}
        style={{
          maxHeight: `min(calc(100vh - ${popoverOffset}px - ${POPOVER_VERTICAL_MARGIN}px - ${POPOVER_INPUT_PADDING}px), ${MAX_HEIGHT}px`,
        }}
        xstyle={styles.card}
      >
        <HStack>{children}</HStack>
      </StudioCard>
    </FocusLock>
  )
}

function calcPopoverOffset(element: HTMLElement) {
  const rect = element.getBoundingClientRect()
  const offset = rect.y + rect.height + POPOVER_VERTICAL_MARGIN
  return offset
}

function usePopoverOffset(element: HTMLElement | null) {
  const [offset, setOffset] = useState<number | null>(element && calcPopoverOffset(element))

  const handleWindowResize = useCallback(() => {
    if (element) {
      setOffset(calcPopoverOffset(element))
    }
  }, [element])

  useEffect(() => {
    if (element) {
      // oxlint-disable-next-line react/set-state-in-effect -- pre-existing violation, to be fixed in a follow-up
      setOffset(calcPopoverOffset(element))
    }
  }, [element])

  useEffect(() => {
    window.addEventListener('resize', handleWindowResize)
    return () => window.removeEventListener('resize', handleWindowResize)
  }, [handleWindowResize])

  return offset
}

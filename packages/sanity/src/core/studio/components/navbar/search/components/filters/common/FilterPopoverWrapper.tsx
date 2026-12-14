import {Flex} from '@sanity/ui'
import {clsx} from 'clsx'
import {isHotkey} from 'is-hotkey-esm'
import {type ComponentProps, type ReactNode, useCallback, useEffect, useState} from 'react'
import FocusLock from 'react-focus-lock'

import {useGlobalKeyDown} from '../../../../../../../../ui-components/hooks/useGlobalKeyDown'
import {useLayer} from '../../../../../../../../ui-components/layer/useLayer'
import {POPOVER_INPUT_PADDING, POPOVER_RADIUS, POPOVER_VERTICAL_MARGIN} from '../../../constants'
import {hiddenOverlay} from './FilterPopoverWrapper.css'

interface FilterPopoverWrapperProps {
  anchorElement?: HTMLElement | null
  children?: ReactNode
  onClose: () => void
}

const isEscape = isHotkey('escape')

const MAX_HEIGHT = 500 // px

function HiddenOverlay(props: ComponentProps<'div'>) {
  const {className, ...rest} = props
  return <div {...rest} className={clsx(hiddenOverlay, className)} />
}

export function FilterPopoverWrapper({
  anchorElement,
  children,
  onClose,
}: FilterPopoverWrapperProps) {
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
    <>
      <HiddenOverlay onClick={onClose} />
      <FocusLock autoFocus={false} returnFocus>
        <Flex
          overflow="hidden"
          radius={POPOVER_RADIUS}
          tone="default"
          style={{
            maxHeight: `min(calc(100vh - ${popoverOffset}px - ${POPOVER_VERTICAL_MARGIN}px - ${POPOVER_INPUT_PADDING}px), ${MAX_HEIGHT}px`,
            zIndex: 1,
          }}
        >
          <Flex>{children}</Flex>
        </Flex>
      </FocusLock>
    </>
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

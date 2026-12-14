import {Text} from '@astryxdesign/core/Text'
import * as stylex from '@stylexjs/stylex'
import {type KeyboardEvent, type ReactNode, useCallback, useMemo, useState} from 'react'

import {StudioCard} from '../../../astryx'
import {useTranslation} from '../../../i18n/hooks/useTranslation'

const styles = stylex.create({
  overlayContainer: {
    position: 'relative',
  },
  flexContainer: {
    'alignItems': 'center',
    'display': 'flex',
    'height': '100%',
    'justifyContent': 'center',
    'left': 0,
    'position': 'absolute',
    'top': 0,
    'width': '100%',
    // The children read these, as there are no descendant selectors in StyleX
    '--activate-card-opacity': {'default': 0, ':hover': 0.9, ':focus': 0.9},
    '--activate-content-opacity': {'default': 0, ':hover': 1, ':focus': 1},
  },
  contentContainer: {
    opacity: 'var(--activate-content-opacity)',
    transition: 'opacity 300ms linear',
    zIndex: 13,
  },
  cardContainer: {
    boxSizing: 'border-box',
    height: '100%',
    left: 0,
    opacity: 'var(--activate-card-opacity)',
    position: 'absolute',
    top: 0,
    transition: 'opacity 150ms ease-in-out',
    width: '100%',
    zIndex: 12,
  },
})

const isTouchDevice = () =>
  (typeof window !== 'undefined' && 'ontouchstart' in window) ||
  (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0)

/**
 * @internal
 */
export interface ActivateOnFocusProps {
  children: ReactNode
  message?: ReactNode
  onActivate?: () => void
  isOverlayActive: boolean
}

/**
 * @internal
 */

export function ActivateOnFocus(props: ActivateOnFocusProps) {
  const {children, message, onActivate, isOverlayActive} = props
  const [focused, setFocused] = useState(false)
  const {t} = useTranslation()

  const handleClick = useCallback(() => {
    if (onActivate) {
      onActivate()
    }
  }, [onActivate])

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (!isOverlayActive) {
        return
      }
      if (event.code === 'Space' && onActivate) {
        event.preventDefault()
        onActivate()
      }
    },
    [isOverlayActive, onActivate],
  )

  const handleDragEnter = useCallback(() => {
    if (!isOverlayActive) {
      return
    }
    if (onActivate) {
      onActivate()
    }
  }, [isOverlayActive, onActivate])

  const handleOnFocus = useCallback(() => {
    setFocused(true)
  }, [])

  const handleBlur = useCallback(() => {
    setFocused(false)
  }, [])

  const msg = useMemo(() => {
    const isTouch = isTouchDevice()
    let messageContext

    if (isTouch) {
      messageContext = 'tap'
    } else if (focused) {
      messageContext = 'click-focused'
    } else {
      messageContext = 'click'
    }

    const text =
      message ||
      t('inputs.portable-text.activate-on-focus-message', {
        context: messageContext,
      })
    return (
      <Text type="body" weight="medium" display="block" hasCapsize>
        {text}
      </Text>
    )
  }, [focused, message, t])

  return (
    <div
      {...stylex.props(styles.overlayContainer)}
      onBlur={handleBlur}
      onClick={handleClick}
      onFocus={handleOnFocus}
      onKeyDown={handleKeyDown}
      onDragEnter={handleDragEnter}
    >
      {isOverlayActive && (
        <div {...stylex.props(styles.flexContainer)} data-testid="activate-overlay" tabIndex={0}>
          <StudioCard
            // Almost all input elements have radius=1, and this component is
            // typically used for overlaying input elements.
            // @todo Consider making `radius` a component property of `ActivateOnFocus`.
            radius={2}
            border
            xstyle={styles.cardContainer}
          />
          <div {...stylex.props(styles.contentContainer)}>{msg}</div>
        </div>
      )}
      {children}
    </div>
  )
}

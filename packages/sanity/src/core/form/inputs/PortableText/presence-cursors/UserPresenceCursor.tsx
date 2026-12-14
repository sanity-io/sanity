import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {AnimatePresence, motion, type Transition, type Variants} from 'motion/react'
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useReducer,
  useState,
  type CSSProperties,
} from 'react'

import {usePresenceReporter} from '../../../../presence/overlay/tracker'
import {type FieldPresenceData, type FormNodePresence} from '../../../../presence/types'
import {useUserColor} from '../../../../user-color/hooks'
import {useIsDarkScheme} from '../hooks/useIsDarkScheme'

const DOT_SIZE = 6

const CONTENT_BOX_VARIANTS: Variants = {
  animate: {opacity: 1, scaleX: 1, scaleY: 1},
  exit: {opacity: 0, scaleX: 0, scaleY: 0.5},
  initial: {opacity: 0, scaleX: 0, scaleY: 0.5},
}

const CONTENT_BOX_TRANSITION: Transition = {
  duration: 0.3,
  ease: 'easeInOut',
  type: 'spring',
  bounce: 0,
}

const CONTENT_TEXT_VARIANTS: Variants = {
  animate: {opacity: 1},
  exit: {opacity: 0},
  initial: {opacity: 0},
}

const CONTENT_TEXT_TRANSITION: Transition = {
  duration: 0.2,
  delay: 0.15,
}

const styles = stylex.create({
  cursorLine: {
    borderLeftColor: 'var(--presence-cursor-bg)',
    borderLeftStyle: 'solid',
    borderLeftWidth: 1,
    marginLeft: '-1px',
    mixBlendMode: 'unset',
    pointerEvents: 'none',
    position: 'relative',
    whiteSpace: 'normal',
    wordBreak: 'normal',
  },
  cursorDot: {
    'backgroundColor': 'var(--presence-cursor-bg)',
    'borderRadius': '50%',
    'height': `${DOT_SIZE}px`,
    'left': '-0.5px',
    'mixBlendMode': 'unset',
    'pointerEvents': 'all',
    'position': 'absolute',
    'top': `-${DOT_SIZE - 1}px`,
    'transform': 'translateX(-50%)',
    'width': `${DOT_SIZE}px`,
    'zIndex': 0,
    // Increase the hit area of the cursor dot
    '::before': {
      content: '""',
      height: `${DOT_SIZE * 3}px`,
      left: '50%',
      opacity: 0.5,
      position: 'absolute',
      top: `-${DOT_SIZE / 2}px`,
      transform: 'translateX(-50%)',
      width: `${DOT_SIZE * 2}px`,
    },
  },
  userBox: {
    backgroundColor: 'var(--presence-cursor-bg)',
    borderRadius: primitives['--sanity-radius-4'],
    boxSizing: 'border-box',
    flex: 1,
    left: `-${DOT_SIZE * 0.75}px`,
    mixBlendMode: 'unset',
    padding: '3px 6px',
    position: 'absolute',
    top: `-${DOT_SIZE * 1.5}px`,
    transformOrigin: 'left',
    userSelect: 'none',
    whiteSpace: 'nowrap',
    zIndex: 1,
  },
  userText: {
    color: 'var(--presence-cursor-fg)',
    mixBlendMode: 'unset',
  },
})

interface UserPresenceCursorProps {
  children?: React.ReactNode
  presence: FormNodePresence
}

/** The nearest ancestor that scrolls vertically, i.e. the editor's scroll container */
function getScrollParent(element: HTMLElement | null): HTMLElement | null {
  let node = element?.parentElement ?? null
  while (node) {
    const {overflowY} = getComputedStyle(node)
    if (overflowY === 'auto' || overflowY === 'scroll') {
      return node
    }
    node = node.parentElement
  }
  return null
}

const increment = (count: number) => count + 1

export function UserPresenceCursor(props: UserPresenceCursorProps): React.JSX.Element {
  const {children, presence} = props
  const {user} = presence
  const {tints} = useUserColor(user.id)
  const isDark = useIsDarkScheme()
  const cursorVars = {
    '--presence-cursor-bg': tints[isDark ? 400 : 500].hex,
    '--presence-cursor-fg': tints[isDark ? 900 : 50].hex,
  } as CSSProperties
  const [hovered, setHovered] = useState<boolean>(false)
  const [element, setElement] = useState<HTMLSpanElement | null>(null)
  const scrollParent = useMemo(() => getScrollParent(element), [element])

  // Register the cursor with the presence overlay, which shows an avatar pointing towards the
  // cursor when it is out of view: at the edge of the editor's scroll container while the cursor
  // is hidden by the editor's own scrolling, or in the overlay's docks when the editor itself is
  // scrolled out of view. `inline` tells the overlay to render nothing while the cursor is visible.
  const reporterId = useId()
  const reporterGetSnapshot = useCallback(
    (): FieldPresenceData => ({
      element,
      presence: [presence],
      maxAvatars: 1,
      inline: true,
      clipElement: scrollParent,
    }),
    [element, presence, scrollParent],
  )
  usePresenceReporter(element ? reporterId : null, reporterGetSnapshot)

  // The overlay only re-measures when a reporter publishes, and scrolling the editor moves the
  // cursor relative to the overlay without re-rendering anything, so publish on scroll.
  const [, publish] = useReducer(increment, 0)
  useEffect(() => {
    if (!scrollParent) return undefined
    scrollParent.addEventListener('scroll', publish, {passive: true})
    return () => scrollParent.removeEventListener('scroll', publish)
  }, [scrollParent])

  const handleMouseEnter = useCallback(() => setHovered(true), [])
  const handleMouseLeave = useCallback(() => setHovered(false), [])

  const testId = useMemo(
    () => `presence-cursor-${user.displayName?.split(' ').join('-')}`,
    [user.displayName],
  )

  return (
    <>
      <span
        {...stylex.props(styles.cursorLine)}
        style={cursorVars}
        contentEditable={false}
        data-testid={testId}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        ref={setElement}
      >
        <AnimatePresence>
          {hovered && (
            <motion.div
              {...stylex.props(styles.userBox)}
              animate="animate"
              exit="exit"
              initial="initial"
              transition={CONTENT_BOX_TRANSITION}
              variants={CONTENT_BOX_VARIANTS}
            >
              <motion.div
                {...stylex.props(styles.userText)}
                animate="animate"
                exit="exit"
                initial="initial"
                transition={CONTENT_TEXT_TRANSITION}
                variants={CONTENT_TEXT_VARIANTS}
              >
                <Text as="div" color="inherit" hasCapsize size="xsm" weight="medium">
                  {user.displayName}
                </Text>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <div {...stylex.props(styles.cursorDot)} />
      </span>
      {children}
    </>
  )
}

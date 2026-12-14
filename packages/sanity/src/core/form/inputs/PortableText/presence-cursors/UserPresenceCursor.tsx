import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {type ColorTints} from '@sanity/color'
import * as stylex from '@stylexjs/stylex'
import {AnimatePresence, motion, type Transition, type Variants} from 'motion/react'
import {useCallback, useEffect, useId, useMemo, useReducer, useState} from 'react'

import {Box, Text, useTheme_v2} from '../../../../../kit'
import {sx} from '../../../../../kit/sx'
import {usePresenceReporter} from '../../../../presence/overlay/tracker'
import {type FieldPresenceData, type FormNodePresence} from '../../../../presence/types'
import {useUserColor} from '../../../../user-color/hooks'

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
  cursorLine: (bg: string, fg: string) => ({
    '--presence-cursor-bg': bg,
    '--presence-cursor-fg': fg,
    'borderLeftWidth': 1,
    'borderLeftStyle': 'solid',
    'borderLeftColor': 'var(--presence-cursor-bg)',
    'marginLeft': -1,
    'position': 'relative',
    'wordBreak': 'normal',
    'whiteSpace': 'normal',
    'mixBlendMode': 'unset',
    'pointerEvents': 'none',
  }),
  cursorDot: {
    'backgroundColor': 'var(--presence-cursor-bg)',
    'borderRadius': '50%',
    'width': DOT_SIZE,
    'height': DOT_SIZE,
    'position': 'absolute',
    'top': -(DOT_SIZE - 1),
    'left': -0.5,
    'transform': 'translateX(-50%)',
    'mixBlendMode': 'unset',
    'zIndex': 0,
    'pointerEvents': 'all',
    // Increase the hit area of the cursor dot
    '::before': {
      content: '""',
      position: 'absolute',
      top: -(DOT_SIZE / 2),
      left: '50%',
      transform: 'translateX(-50%)',
      width: DOT_SIZE * 2,
      height: DOT_SIZE * 3,
      opacity: 0.5,
    },
  },
  userBox: {
    position: 'absolute',
    top: -(DOT_SIZE * 1.5),
    left: -(DOT_SIZE * 0.75),
    transformOrigin: 'left',
    whiteSpace: 'nowrap',
    paddingBlock: 3,
    paddingInline: 6,
    boxSizing: 'border-box',
    borderRadius: primitives['--sanity-radius-4'],
    backgroundColor: 'var(--presence-cursor-bg)',
    zIndex: 1,
    mixBlendMode: 'unset',
    userSelect: 'none',
  },
  userText: {
    color: 'var(--presence-cursor-fg)',
    mixBlendMode: 'unset',
  },
})

const MotionBox = motion.create(Box)
const MotionText = motion.create(Text)

function CursorLine(props: React.ComponentProps<'span'> & {tints: ColorTints}): React.JSX.Element {
  const {tints, className, style, ...rest} = props
  const isDark = useTheme_v2().color._dark
  const bg = tints[isDark ? 400 : 500].hex
  const fg = tints[isDark ? 900 : 50].hex
  return <span {...rest} {...sx([styles.cursorLine(bg, fg)], className, style)} />
}

function CursorDot(): React.JSX.Element {
  return <div {...stylex.props(styles.cursorDot)} />
}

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
      <CursorLine
        tints={tints}
        contentEditable={false}
        data-testid={testId}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        ref={setElement}
      >
        <AnimatePresence>
          {hovered && (
            <MotionBox
              animate="animate"
              exit="exit"
              flex={1}
              initial="initial"
              transition={CONTENT_BOX_TRANSITION}
              variants={CONTENT_BOX_VARIANTS}
              xstyle={styles.userBox}
            >
              <MotionText
                animate="animate"
                exit="exit"
                initial="initial"
                size={0}
                transition={CONTENT_TEXT_TRANSITION}
                variants={CONTENT_TEXT_VARIANTS}
                weight="medium"
                as="div"
                trim={true}
                xstyle={styles.userText}
              >
                {user.displayName}
              </MotionText>
            </MotionBox>
          )}
        </AnimatePresence>

        <CursorDot />
      </CursorLine>
      {children}
    </>
  )
}

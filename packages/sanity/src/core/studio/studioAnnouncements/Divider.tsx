import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {useEffect, useRef, useState} from 'react'

const styles = stylex.create({
  outer: {paddingBottom: primitives['--sanity-space-4']},
  inner: {
    paddingBlock: primitives['--sanity-space-3'],
    paddingInline: primitives['--sanity-space-3'],
  },
  hr: {
    backgroundColor: 'var(--card-border-color)',
    borderWidth: 0,
    height: 1,
    margin: 0,
    transitionDuration: '0.3s',
    transitionProperty: 'opacity',
    transitionTimingFunction: 'ease',
    width: '100%',
  },
  shown: {opacity: 1},
  hidden: {opacity: 0},
})

interface DividerProps {
  parentRef: React.RefObject<HTMLDivElement | null>
}

/**
 * This is the threshold for the divider to start fading
 * uses a negative value to start fading before reaching the top
 * of the parent.
 * We want to fade out the divider so it doesn't overlap with the close icon when reaching the top.
 * It's the sum of the title height (48px) and the divider padding top (12px)
 */
const DIVIDER_FADE_THRESHOLD = '-60px 0px 0px 0px'

/**
 * A divider that fades when reaching the top of the parent.
 */
export function Divider({parentRef}: DividerProps): React.JSX.Element {
  const itemRef = useRef<HTMLHRElement | null>(null)
  const [show, setShow] = useState(true)

  useEffect(() => {
    const item = itemRef.current
    const parent = parentRef.current

    if (!item || !parent) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShow(entry.isIntersecting)
      },
      {root: parent, threshold: 0, rootMargin: DIVIDER_FADE_THRESHOLD},
    )

    observer.observe(item)

    // oxlint-disable-next-line consistent-return
    return () => {
      observer.disconnect()
    }
  }, [parentRef])

  return (
    <div {...stylex.props(styles.outer)}>
      <div {...stylex.props(styles.inner)}>
        <hr ref={itemRef} {...stylex.props(styles.hr, show ? styles.shown : styles.hidden)} />
      </div>
    </div>
  )
}

import {addTransitionType, startTransition, useEffect, useRef, useState} from 'react'

/**
 * Transition type of the studio's fade-ins: elements that fade in as they mount, through a
 * `<ViewTransition>` enter animation. While one runs, the package's global CSS keeps the root out of
 * the transition and lets the transition's overlay pass clicks through, so the rest of the page can
 * be clicked during the fade. The element that fades in cannot: an element in a view transition
 * takes no clicks until it ends.
 *
 * @internal
 */
export const FADE_IN_TRANSITION_TYPE = 'sanity-fade-in'

/**
 * `value`, a render later, changed in a transition of its own that carries `transitionType`. A
 * `<ViewTransition>` only animates in a transition, and its CSS can only target the transitions
 * that carry a type, so an element that fades in as it mounts reads whether it is shown through
 * this.
 *
 * @param initialValue - The value of the first render, `value` unless given
 * @internal
 */
export function useValueInTransition<T>(value: T, transitionType: string, initialValue = value): T {
  const [shown, setShown] = useState(initialValue)
  // The last value a transition was started for, rather than `shown`: a value that changes back
  // before its transition commits would otherwise leave that transition to win
  const requested = useRef(initialValue)

  useEffect(() => {
    if (Object.is(requested.current, value)) return
    requested.current = value
    startTransition(() => {
      addTransitionType(transitionType)
      setShown(value)
    })
  }, [transitionType, value])

  return shown
}

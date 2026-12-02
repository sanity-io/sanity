import {expect, onTestFinished} from 'vitest'

/** The enter animation of one element in a view transition */
export interface ViewTransitionEnterAnimation {
  /** The element React named, by `data-testid`, else `data-ui`, else tag name */
  element: string
  duration: number
  /** The timing function, which CSS puts on each keyframe */
  easing: string
  /** The values the animation runs through, by property */
  keyframes: Record<string, string[]>
}

/** One view transition React started, read once it is ready to animate */
export interface ViewTransitionRecord {
  types: string[]
  /** The root's `view-transition-name`: `none` leaves the rest of the page out of it */
  rootName: string
  enters: ViewTransitionEnterAnimation[]
}

const PROPERTIES = ['opacity', 'scale', 'translate'] as const

function namedElements(): Map<string, string> {
  const elements = new Map<string, string>()
  for (const element of document.body.querySelectorAll<HTMLElement>('*')) {
    const name = element.style.viewTransitionName
    if (name && name !== 'none') {
      elements.set(name, element.dataset.testid ?? element.dataset.ui ?? element.localName)
    }
  }
  return elements
}

function enterAnimations(names: Map<string, string>): ViewTransitionEnterAnimation[] {
  return document.getAnimations().flatMap((animation) => {
    const effect = animation.effect
    const name =
      effect instanceof KeyframeEffect &&
      effect.pseudoElement?.match(/^::view-transition-new\((.+)\)$/)?.[1]
    if (!effect || !name) return []
    const frames = (effect as KeyframeEffect).getKeyframes()
    const keyframes: Record<string, string[]> = {}
    for (const property of PROPERTIES) {
      const values = frames.flatMap((frame) => (property in frame ? [String(frame[property])] : []))
      if (values.length > 0) keyframes[property] = values
    }
    return [
      {
        element: names.get(name) ?? name,
        duration: Number(effect.getTiming().duration),
        easing: frames[0]?.easing ?? effect.getTiming().easing ?? '',
        keyframes,
      },
    ]
  })
}

/**
 * Records the view transitions React starts, and lets the browser run them. With `hold`, each one
 * stops its animations once it is ready, and stays on screen until `release` is called, so a test
 * can act while one plays.
 */
export function recordViewTransitions({hold = false}: {hold?: boolean} = {}) {
  const records: ViewTransitionRecord[] = []
  const held: Animation[] = []
  const startViewTransition = Document.prototype.startViewTransition
  function recordingStartViewTransition(
    this: Document,
    options?: ViewTransitionUpdateCallback | StartViewTransitionOptions,
  ) {
    const transition = startViewTransition.call(this, options)
    const types = typeof options === 'object' ? [...(options.types ?? [])] : []
    transition.ready.then(
      () => {
        const animations = document
          .getAnimations()
          .filter((animation) => (animation.effect as KeyframeEffect | null)?.pseudoElement)
        if (hold) {
          for (const animation of animations) animation.pause()
          held.push(...animations)
        }
        records.push({
          types,
          rootName: getComputedStyle(document.documentElement).viewTransitionName,
          enters: enterAnimations(namedElements()),
        })
      },
      () => {},
    )
    return transition
  }
  Object.defineProperty(document, 'startViewTransition', {
    configurable: true,
    value: recordingStartViewTransition,
  })
  const release = () => {
    for (const animation of held.splice(0)) animation.finish()
  }
  onTestFinished(() => {
    release()
    Reflect.deleteProperty(document, 'startViewTransition')
  })
  return {records, release}
}

/**
 * Waits for `TestWrapper`'s pane layout to fade in, and for every other CSS transition on the page
 * to end. Chromium crashes the page when a view transition starts inside an iframe, where the
 * browser suite runs, while a CSS transition is running.
 */
export async function waitForCssTransitions(): Promise<void> {
  await expect
    .poll(
      () => document.querySelector('[data-ui="PaneLayout"]')?.hasAttribute('data-mounted') ?? true,
    )
    .toBe(true)
  const running = document.getAnimations().filter((animation) => animation instanceof CSSTransition)
  await Promise.all(running.map((animation) => animation.finished.catch(() => undefined)))
}

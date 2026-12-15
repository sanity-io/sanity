import {useSyncExternalStore} from 'react'

import {kitScales} from '../theme/tokens'

const MEDIA = kitScales.media

interface MediaSize {
  index: number
  mq: MediaQueryList
}

function getMediaQuery(index: number): string {
  if (index === 0) return `screen and (max-width: ${MEDIA[0] - 1}px)`
  if (index === MEDIA.length) return `screen and (min-width: ${MEDIA[index - 1]}px)`
  return `screen and (min-width: ${MEDIA[index - 1]}px) and (max-width: ${MEDIA[index] - 1}px)`
}

let sizes: MediaSize[] | undefined

/** Largest breakpoint first, so the first match is the index. Created on first use (client only). */
function getSizes(): MediaSize[] {
  if (!sizes) {
    sizes = []
    for (let index = MEDIA.length; index > -1; --index) {
      sizes.push({index, mq: window.matchMedia(getMediaQuery(index))})
    }
  }
  return sizes
}

function getSnapshot(): number {
  for (const {index, mq} of getSizes()) {
    if (mq.matches) return index
  }
  return 0
}

const subscribers = new Set<() => void>()
let disposeQueries: (() => void) | undefined

/**
 * One `change` listener per breakpoint query for the whole page, however many components read the
 * index: they all subscribe to this store. A page holds a closed tooltip for every button, and
 * each of those has a layer.
 */
function subscribe(onStoreChange: () => void): () => void {
  subscribers.add(onStoreChange)
  if (!disposeQueries) {
    const disposeFns: (() => void)[] = []
    for (const {mq} of getSizes()) {
      const handleChange = () => {
        if (!mq.matches) return
        for (const subscriber of subscribers) subscriber()
      }
      mq.addEventListener('change', handleChange)
      disposeFns.push(() => mq.removeEventListener('change', handleChange))
    }
    disposeQueries = () => {
      for (const disposeFn of disposeFns) disposeFn()
    }
  }

  return () => {
    subscribers.delete(onStoreChange)
    if (subscribers.size === 0) {
      disposeQueries?.()
      disposeQueries = undefined
    }
  }
}

function subscribeNever(): () => void {
  return () => {}
}

function getServerSnapshot(): number {
  return 0
}

/**
 * The index of the theme breakpoint the viewport is in: `0` below 360px, `1` from 360px, `2` from
 * 600px, `3` from 900px, `4` from 1200px, `5` from 1800px and `6` from 2400px.
 *
 * @public
 */
export function useMediaIndex(): number {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

/**
 * `useMediaIndex()` that only listens for changes while `subscribed`. Otherwise it reads the index
 * at render and subscribes no listener, for a component that needs the breakpoint only when it
 * is configured per breakpoint.
 *
 * @internal
 */
export function useMediaIndexWhen(subscribed: boolean): number {
  return useSyncExternalStore(
    subscribed ? subscribe : subscribeNever,
    getSnapshot,
    getServerSnapshot,
  )
}

/** Forgets the cached `MediaQueryList`s. For tests that replace `window.matchMedia`. @internal */
export function _resetMediaIndexStore(): void {
  disposeQueries?.()
  disposeQueries = undefined
  subscribers.clear()
  sizes = undefined
}

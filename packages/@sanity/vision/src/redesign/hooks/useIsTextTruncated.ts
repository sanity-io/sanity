import {useLayoutEffect, useState} from 'react'

/**
 * Whether a `VisionText` with `truncate`, whose content is plain text, cuts it off. The element
 * itself draws the ellipsis, so it is what overflows. It is measured again whenever it resizes and
 * whenever its text changes, as a longer title in a tab of the same width truncates without
 * resizing anything.
 */
export function useIsTextTruncated(text: HTMLElement | null): boolean {
  const [truncated, setTruncated] = useState(false)

  useLayoutEffect(() => {
    if (!text) return undefined
    const clip = text
    const measure = () => setTruncated(clip.scrollWidth > clip.clientWidth)
    measure()
    const resizeObserver = new ResizeObserver(measure)
    resizeObserver.observe(clip)
    const mutationObserver = new MutationObserver(measure)
    mutationObserver.observe(clip, {characterData: true, childList: true, subtree: true})
    return () => {
      resizeObserver.disconnect()
      mutationObserver.disconnect()
    }
  }, [text])

  return text ? truncated : false
}

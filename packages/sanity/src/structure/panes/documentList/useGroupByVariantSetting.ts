import {useCallback, useState} from 'react'

import {supportsLocalStorage} from '../../../core/util/supportsLocalStorage'

const STORAGE_PREFIX = 'sanity-studio:structure-tool:group-by-variant:'

function read(key: string): boolean {
  if (!supportsLocalStorage) return false
  try {
    return window.localStorage.getItem(STORAGE_PREFIX + key) === 'true'
  } catch {
    return false
  }
}

/**
 * Whether Group by variant is on for a list, remembered per type (or pane) in this browser.
 *
 * Stored locally rather than as a Studio preference: preference keys are declared by the SDK,
 * which has no key for it yet. Moving it to `studio.structure-tool.group-by-variant.{...paneKey}`
 * needs that key in `@sanity/sdk` first.
 *
 * @internal
 */
export function useGroupByVariantSetting(key: string): [boolean, () => void] {
  const [enabled, setEnabled] = useState(() => read(key))
  const toggle = useCallback(() => {
    setEnabled((current) => {
      const next = !current
      if (supportsLocalStorage) {
        try {
          if (next) window.localStorage.setItem(STORAGE_PREFIX + key, 'true')
          else window.localStorage.removeItem(STORAGE_PREFIX + key)
        } catch {
          // Storage can be full or blocked: the toggle still works for this session
        }
      }
      return next
    })
  }, [key])
  return [enabled, toggle]
}

// The variant definitions and their dimensions, read live from the dataset. Ported from the old
// studio's c1/world.ts without its Config panel: Personalization is the GA project, so every
// dimension is shown.

import {useEffect, useState} from 'react'
import {useClient} from 'sanity'

import {withObjectConditions} from '../data/legacyConditions'
import {deriveDimensions, type DimensionSpec, type SystemVariant} from './model'

const DEFINITIONS_GROQ = `*[_type == "system.variant"]{_id, conditions, priority, metadata}`
const cache = new Map<string, Promise<SystemVariant[]>>()

/** LIVE: the variant definitions of the dataset (raw perspective). Reloaded on window focus. */
export function useVariantDefinitions(): SystemVariant[] {
  const studioClient = useClient({apiVersion: 'X'})
  const [variants, setVariants] = useState<SystemVariant[]>([])

  useEffect(() => {
    const {projectId, dataset} = studioClient.config()
    const key = `${projectId}/${dataset}`
    let cancelled = false
    const load = (fresh: boolean) => {
      if (fresh) cache.delete(key)
      let pending = cache.get(key)
      if (!pending) {
        pending = studioClient
          .withConfig({apiVersion: 'X', perspective: 'raw', useCdn: false})
          .fetch<SystemVariant[]>(DEFINITIONS_GROQ)
          .then(withObjectConditions)
        cache.set(key, pending)
      }
      pending
        .then((next) => !cancelled && setVariants(next))
        .catch(() => !cancelled && setVariants([]))
    }
    load(false)
    const onFocus = () => load(true)
    window.addEventListener('focus', onFocus)
    return () => {
      cancelled = true
      window.removeEventListener('focus', onFocus)
    }
  }, [studioClient])

  return variants
}

/** Every dimension the definitions use. */
export function useDimensions(): DimensionSpec[] {
  return deriveDimensions(useVariantDefinitions())
}

// The old navbar's perspective state, read from today's Studio. The open beta navbar (old C1 B) has
// one copy of the choice, the router's variant param, so `chosen` is the conditions of the
// definition it names, and `version` is the global perspective.

import {useMemo} from 'react'
import {usePerspective} from 'sanity'

import {type Chosen} from './model'
import {useVariantDefinitions} from './world'

export function usePerspectiveState(): {chosen: Chosen; version: string} {
  const {selectedPerspectiveName, selectedVariantNames} = usePerspective()
  const selectedVariantName = selectedVariantNames[0]
  const definitions = useVariantDefinitions()
  const chosen = useMemo<Chosen>(() => {
    const id = selectedVariantName?.replace(/^_\.variants\./, '')
    return definitions.find((v) => v._id.replace(/^_\.variants\./, '') === id)?.conditions ?? {}
  }, [selectedVariantName, definitions])
  return {chosen, version: selectedPerspectiveName ?? 'drafts'}
}

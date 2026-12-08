// The visitor the Visitor lens resolves for, read from the Studio's own perspective. Ported from the
// old studio's c1/state.tsx, which kept its own copy of the variant values for its navbar designs;
// here the Studio's chosen variants are the only copy: their definitions' conditions together are
// the visitor.

import {usePerspective} from 'sanity'

import {type Chosen} from './model'
import {useVariantDefinitions} from './world'

/** The version: `drafts`, `published`, or a release id. */
export type VersionId = string

export interface PerspectiveValue {
  version: VersionId
  chosen: Chosen
}

const shortId = (id: string) => id.replace(/^_\.variants\./, '')

export function usePerspectiveState(): PerspectiveValue {
  const {selectedPerspectiveName, selectedVariantNames} = usePerspective()
  const definitions = useVariantDefinitions()
  const chosen: Chosen = {}
  for (const name of selectedVariantNames) {
    const definition = definitions.find((d) => shortId(d._id) === shortId(name))
    Object.assign(chosen, definition?.conditions)
  }
  return {version: selectedPerspectiveName ?? 'drafts', chosen}
}

import {useMemo} from 'react'
import {useObservable} from 'react-rx'
import {map, of} from 'rxjs'

import {useClient} from '../../../core/hooks/useClient'
import {DEFAULT_STUDIO_CLIENT_OPTIONS} from '../../../core/studioClient'
import {getBaseId} from './variantSplit'

// Every published or draft version of the variant; releases' copies don't count, as on the rows
const QUERY = `*[_id in path("versions.**") && ($variantRef in _system.variants[]._ref || _system.variant._ref == $variantRef) && (!defined(_system.bundleId) || _system.bundleId == "drafts")]._id`

/**
 * Which of the documents a list resolved have a version for a variant: the base ids (published
 * ids) of the listed documents that have a published or draft version of `variantDocumentId`,
 * whichever version the list resolved them to. The row marks count the same versions. Asks again
 * when the set of listed ids or the variant changes, so a document that gains or loses a variant
 * version moves section.
 *
 * `null` until the answer arrives, or without a variant.
 *
 * @internal
 */
export function useVariantVersionIds(
  resolvedIds: string[],
  variantDocumentId: string | undefined,
): ReadonlySet<string> | null {
  const client = useClient(DEFAULT_STUDIO_CLIENT_OPTIONS)
  const idsKey = resolvedIds.toSorted().join(',')
  const ids$ = useMemo(() => {
    if (!variantDocumentId) return of(null)
    if (!idsKey) return of(new Set<string>())
    return client.observable
      .fetch<string[]>(
        QUERY,
        {variantRef: variantDocumentId},
        {perspective: 'raw', tag: 'document-list.variant-split'},
      )
      .pipe(
        map((versionIds) => {
          const listed = new Set(idsKey.split(',').map(getBaseId))
          return new Set(versionIds.map(getBaseId).filter((id) => listed.has(id)))
        }),
      )
  }, [client, idsKey, variantDocumentId])
  return useObservable(ids$, null)
}

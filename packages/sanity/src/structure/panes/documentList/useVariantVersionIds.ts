import {useMemo} from 'react'
import {useObservable} from 'react-rx'
import {map, of} from 'rxjs'

import {useClient} from '../../../core/hooks/useClient'
import {DEFAULT_STUDIO_CLIENT_OPTIONS} from '../../../core/studioClient'

const QUERY = `*[_id in $ids && ($variantRef in _system.variants[]._ref || _system.variant._ref == $variantRef)]._id`

/**
 * Which of the documents a list resolved belong to a variant. Takes the resolved ids (each item's
 * `_originalId`: the variant's version when it has one, otherwise the base document) and asks
 * Content Lake once which of them are versions of `variantDocumentId`. Asks again only when the
 * set of ids or the variant changes, so a document that gains or loses a variant version (its
 * resolved id changes) moves section.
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
        {ids: idsKey.split(','), variantRef: variantDocumentId},
        {perspective: 'raw', tag: 'document-list.variant-split'},
      )
      .pipe(map((ids) => new Set(ids)))
  }, [client, idsKey, variantDocumentId])
  return useObservable(ids$, null)
}

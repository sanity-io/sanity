// Where one document has a version of one variant: `published`, `drafts` or a release id per
// version. Read live (raw perspective), refetched when a version of the document changes.

import {useEffect, useState} from 'react'
import {useClient} from 'sanity'

// Typed as a plain string: the client's GROQ parameter inference does not follow `_system` refs.
const QUERY: string = `*[_system.group._ref == $id && _system.variant._ref == $variant]{_id, "bundle": _system.bundleId}`
const LISTEN = `*[_system.group._ref == $id]`

/** The bundles the variant has a version in, or `null` while loading or with no variant. */
export function useVariantBundles(
  documentId: string,
  variantRef: string | undefined,
): string[] | null {
  const studio = useClient({apiVersion: 'X'})
  // Keyed by what it was read for, so a new document or variant reads as loading without a reset.
  const key = `${documentId}|${variantRef ?? ''}`
  const [state, setState] = useState<{key: string; bundles: string[]} | null>(null)

  useEffect(() => {
    if (!variantRef) return undefined
    const variant = variantRef
    const client = studio.withConfig({apiVersion: 'X', perspective: 'raw', useCdn: false})
    let cancelled = false
    const load = async () => {
      try {
        const params: Record<string, string> = {id: documentId, variant}
        const rows = (await client.fetch(QUERY, params)) as {
          _id: string
          bundle?: string | null
        }[]
        if (!cancelled) setState({key, bundles: rows.map((row) => row.bundle ?? 'published')})
      } catch {
        if (!cancelled) setState({key, bundles: []})
      }
    }
    void load()
    let timer: ReturnType<typeof setTimeout> | undefined
    const subscription = client
      .listen(
        LISTEN,
        {id: documentId},
        {includeResult: false, includeAllVersions: true, visibility: 'query'},
      )
      .subscribe({
        next: () => {
          clearTimeout(timer)
          timer = setTimeout(load, 800)
        },
        error: () => undefined,
      })
    return () => {
      cancelled = true
      clearTimeout(timer)
      subscription.unsubscribe()
    }
  }, [studio, documentId, variantRef, key])

  return variantRef && state?.key === key ? state.bundles : null
}

/** Does the variant have a version in the perspective in view? A draft counts as published does in Drafts. */
export function hasVersionHere(bundles: readonly string[], perspective: string): boolean {
  if (perspective === 'drafts') return bundles.includes('drafts') || bundles.includes('published')
  return bundles.includes(perspective)
}

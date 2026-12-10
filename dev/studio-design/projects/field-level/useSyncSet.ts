import {useEffect, useMemo, useSyncExternalStore} from 'react'
import {type SanityClient, useClient} from 'sanity'

// One document set: the base (published and draft) and every variant of it, fetched once per base
// and shared by every field of the form. Raw perspective, like the field marks.

type Doc = Record<string, unknown> & {_id: string; _rev?: string}

export interface VariantDoc {
  /** The variant's published version: what "follows the base" is measured on. */
  id: string
  /** Every version of this variant (its drafts in releases too), so a form on any of them finds it. */
  ids: string[]
  /** The variant definition's id, `_.variants.<name>`. */
  ref: string
  title: string
  dimensions: Record<string, string>
  doc: Doc
}

export interface SyncSet {
  baseId: string
  basePublished: Doc | null
  baseDraft: Doc | null
  variants: VariantDoc[]
  ready: boolean
}

const QUERY = `{
  "published": *[_id == $id][0],
  "draft": *[_id == "drafts." + $id][0],
  "variants": *[_system.group._ref == $id && defined(_system.variant)]{
    "doc": @,
    "ref": _system.variant._ref,
    "bundle": _system.bundleId,
    "def": *[_id == ^._system.variant._ref][0]{"title": metadata.title, conditions}
  }
}`

interface Raw {
  published: Doc | null
  draft: Doc | null
  variants: {
    doc: Doc
    ref: string
    bundle?: string
    def: {title?: string; name?: string; conditions?: Record<string, string>} | null
  }[]
}

const cache = new Map<string, SyncSet & {at: number; loading: boolean}>()
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => void listeners.delete(l)
}
const STALE_MS = 6000

export const baseIdOf = (id: string) => id.replace(/^(drafts\.|versions\.[^.]+\.)/, '')

export function useSyncSet(id: string | undefined): SyncSet | null {
  const client0 = useClient({apiVersion: 'X'})
  const client = useMemo(
    () => client0.withConfig({apiVersion: 'X', perspective: 'raw', useCdn: false}),
    [client0],
  )
  const baseId = id ? baseIdOf(id) : ''
  const entry = useSyncExternalStore(subscribe, () => cache.get(baseId) ?? null)

  // A publish, a sync or an edit elsewhere changes the set: listen, once per base for all fields.
  useEffect(() => (baseId ? listenTo(client, baseId) : undefined), [client, baseId])

  useEffect(() => {
    if (!baseId) return
    const known = cache.get(baseId)
    if (known?.loading || (known && Date.now() - known.at < STALE_MS)) return
    cache.set(baseId, {
      ...(known ?? {baseId, basePublished: null, baseDraft: null, variants: [], ready: false}),
      at: Date.now(),
      loading: true,
    })
    client
      .fetch<Raw>(QUERY, {id: baseId})
      .then((raw) =>
        cache.set(baseId, {
          baseId,
          basePublished: raw.published,
          baseDraft: raw.draft,
          variants: groupVariants(raw.variants),
          ready: true,
          at: Date.now(),
          loading: false,
        }),
      )
      .catch(() => cache.set(baseId, {...cache.get(baseId)!, ready: true, loading: false}))
      .finally(emit)
    // No dependency list on purpose: it runs after every render and fetches at most every STALE_MS.
  })

  return entry
}

const LISTEN = `*[_id == $id || _id == "drafts." + $id || _system.group._ref == $id]`
const listening = new Map<string, {count: number; stop: () => void}>()

/** One listener per base, shared by every field that reads the set; stops with the last one. */
function listenTo(client: SanityClient, baseId: string): () => void {
  const known = listening.get(baseId)
  if (known) known.count++
  else {
    let timer: ReturnType<typeof setTimeout> | undefined
    const sub = client
      .listen(LISTEN, {id: baseId}, {includeResult: false, visibility: 'query'})
      .subscribe(() => {
        // A publish arrives as several events: read the set once they settle.
        clearTimeout(timer)
        timer = setTimeout(() => refreshSyncSet(baseId), 400)
      })
    listening.set(baseId, {
      count: 1,
      stop: () => {
        clearTimeout(timer)
        sub.unsubscribe()
      },
    })
  }
  return () => {
    const entry = listening.get(baseId)
    if (!entry) return
    entry.count--
    if (entry.count === 0) {
      entry.stop()
      listening.delete(baseId)
    }
  }
}

/** Forget the fetched set, after a write, so the next render reads it again. */
export function refreshSyncSet(baseId: string) {
  // Stale, not gone: the fields keep their marks while the set reloads.
  const known = cache.get(baseId)
  if (known) cache.set(baseId, {...known, at: 0, loading: false})
  emit()
}

/** One entry per variant: its published version leads, its other versions are listed by id. */
function groupVariants(rows: Raw['variants']): VariantDoc[] {
  const byRef = new Map<string, Raw['variants']>()
  for (const row of rows) byRef.set(row.ref, [...(byRef.get(row.ref) ?? []), row])
  return [...byRef.values()].map((group) => {
    const lead = group.find((r) => !r.bundle) ?? group[0]
    return {
      id: lead.doc._id,
      ids: group.map((r) => r.doc._id),
      ref: lead.ref,
      title: lead.def?.title ?? lead.ref.split('.').pop() ?? lead.doc._id,
      dimensions: lead.def?.conditions ?? {},
      doc: lead.doc,
    }
  })
}

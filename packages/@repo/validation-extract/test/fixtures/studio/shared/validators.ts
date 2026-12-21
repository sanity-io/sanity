import {type ValidationContext} from '@sanity/types'

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/**
 * Shared pure validation helper demonstrating transitive local helper imports
 * inside Mode 1's strict UI-free boundary.
 */
export function hasBalancedPortableTextCallouts(blocks: unknown): {
  valid: boolean
  offendingKey?: string
} {
  if (!Array.isArray(blocks)) return {valid: true}

  let calloutCount = 0
  let lastKey: string | undefined

  for (const item of blocks) {
    if (typeof item !== 'object' || item === null) continue
    const record = item as {_type?: unknown; _key?: unknown; children?: unknown[]}
    if (record._type === 'block' && Array.isArray(record.children)) {
      for (const child of record.children) {
        if (
          typeof child === 'object' &&
          child !== null &&
          (child as {_type?: unknown})._type === 'callout'
        ) {
          calloutCount += 1
          lastKey =
            typeof (child as {_key?: unknown})._key === 'string'
              ? (child as {_key: string})._key
              : undefined
        }
      }
    }
  }

  if (calloutCount > 2) {
    return {valid: false, offendingKey: lastKey}
  }

  return {valid: true}
}

export async function isSlugUniqueInDataset(
  slug: string,
  context: ValidationContext,
): Promise<boolean> {
  const {document, getClient} = context
  if (!document?._id) return true
  const rawId = document._id.replace(/^drafts\./, '')
  const client = getClient({apiVersion: '2025-02-19'})
  const count = await client.fetch<number>(
    `count(*[_type == $type && slug.current == $slug && !(_id in [$draft, $published])])`,
    {
      type: document._type,
      slug,
      draft: `drafts.${rawId}`,
      published: rawId,
    },
  )
  return count === 0
}

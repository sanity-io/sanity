// DS-FLN Needs value at publish: what Publish does in a variant while a field the base marked
// "Needs value" still follows the base (Jiqing's open question 2: block, or only warn).
//  A · Block: Publish is off, and says which fields still need a value.
//  B · Warn: Publish stays on, in caution, and says the same.
// Through the public document.actions API, wrapping Studio's own Publish action.

import {
  type DocumentActionComponent,
  type DocumentActionProps,
  type DocumentActionsResolver,
  useSchema,
} from 'sanity'
import {useRouter} from 'sanity/router'

import {useChoice} from '../../kit/options/store'
import {fieldState, ruleFor} from './contract'
import * as lake from './mockLake'
import {fieldLevelRows} from './rows'
import {useSyncSet} from './useSyncSet'

const ROW = fieldLevelRows.find((r) => r.row === 'DS-FLN')!

/** The fields of this variant that still need a value of their own, by title. */
function useMissing(props: DocumentActionProps): string[] {
  const syncSet = useSyncSet(props.id)
  const router = useRouter()
  const schema = useSchema()
  // Only in a variant: the navbar names it. Its draft may not exist yet, so its published version
  // from the sync set stands in.
  const chosen = String(router.stickyParams.variant ?? '').replace(/^variant:/, '')
  if (!chosen || !syncSet?.ready || !syncSet.basePublished) return []
  const variant =
    syncSet.variants.find((v) => props.version && v.ids.includes(props.version._id)) ??
    syncSet.variants.find((v) => v.ref === `_.variants.${chosen}`)
  if (!variant) return []
  const doc = props.version ?? variant.doc
  const policy = lake.baseData(syncSet.baseId).policy
  const type = schema.get(props.type)
  const fields =
    type && 'fields' in type ? (type.fields as {name: string; type?: {title?: string}}[]) : []
  return fields
    .filter((f) => {
      const rule = ruleFor(policy, f.name, variant.dimensions, variant.id)
      if (rule !== 'needsValue') return false
      return (
        fieldState({
          path: f.name,
          rule,
          unsynced: lake.unsyncedOf(variant.id, f.name),
          basePublished: syncSet.basePublished?.[f.name],
          baseCurrent: syncSet.basePublished?.[f.name],
          variantValue: (doc as Record<string, unknown>)[f.name],
        }) === 'needsValue'
      )
    })
    .map((f) => f.type?.title ?? f.name)
}

const list = (titles: string[]) =>
  titles.length === 1 ? titles[0] : `${titles.slice(0, -1).join(', ')} and ${titles.at(-1)}`

function wrapPublish(Publish: DocumentActionComponent): DocumentActionComponent {
  function NeedsValuePublish(props: DocumentActionProps) {
    const result = Publish(props)
    const option = useChoice(ROW)
    const missing = useMissing(props)
    if (!result || option === 'baseline' || missing.length === 0) return result
    const why = `${list(missing).replace(/^./, (c) => c.toUpperCase())} ${missing.length === 1 ? 'needs' : 'need'} a value for this variant`
    if (option === 'A')
      return {
        ...result,
        disabled: true,
        title: `${why}. Give ${missing.length === 1 ? 'it' : 'them'} one to publish.`,
      }
    return {
      ...result,
      tone: 'caution' as const,
      title: `${why}. Publishing now keeps the base's value there.`,
    }
  }
  NeedsValuePublish.action = Publish.action
  return NeedsValuePublish
}

export const needsValueActions: DocumentActionsResolver = (prev) =>
  prev.map((action) => (action.action === 'publish' ? wrapPublish(action) : action))

// DS-C13 Add variant entry points, option A (the old studio's C13 B), on today's code through public
// APIs only:
//   - "<Type> as a variant…" in the navbar "+" and every list pane's "+": one template per type
//     (schema.templates), taken out of the create menus by document.newDocumentOptions unless the
//     row is on A. The navbar's list is resolved once when the studio loads, so the studio reloads
//     when this row's choice changes (as CV-T2.1 does).
//   - "Add variant" in the document actions, right after Publish.
// Both open the document with its version inventory (the Manage versions panel), where Create
// variant is. "as a variant…" first saves a draft of the type, since a variant is a version of a
// document that exists. On the stopgap dataset (variants-2-0, which this studio only reads) it does
// not save: it opens the type's plain new document and says why.

import {useToast} from '@sanity/ui/toast'
import {useEffect} from 'react'
import {
  type DocumentActionComponent,
  type DocumentActionsResolver,
  type NewDocumentOptionsResolver,
  type Template,
  type TemplateResolver,
  useClient,
  useDataset,
  useTemplates,
} from 'sanity'
import {useRouter} from 'sanity/router'

import {getChoice, subscribe, useChoice} from '../../kit/options/store'
import {STOPGAP_DATASET} from '../../kit/workspaces'
import {personalizationRows} from './rows'

const ROW = personalizationRows.find((row) => row.row === 'DS-C13')!

/** The version inventory's inspector, as core names it (DOCUMENT_GROUP_INSPECTOR_NAME). */
const INVENTORY_INSPECTOR = 'sanity/structure/document-group'

/** The template ids end with this, so the create points can tell them from the type's own. */
const AS_VARIANT_SUFFIX = '--as-variant'

const isOn = () => getChoice(ROW) === 'A'

let watching = false
function reloadOnChange() {
  if (watching || typeof window === 'undefined') return
  watching = true
  const loaded = getChoice(ROW)
  subscribe(() => {
    if (getChoice(ROW) !== loaded) window.location.reload()
  })
}

export const asVariantTemplates: TemplateResolver = (prev) => {
  reloadOnChange()
  const added = prev
    .filter((template) => template.id === template.schemaType)
    .map((template): Template => ({
      id: `${template.schemaType}${AS_VARIANT_SUFFIX}`,
      title: `${template.title} as a variant…`,
      schemaType: template.schemaType,
      value: template.value,
    }))
  return [...prev, ...added]
}

export const asVariantNewDocumentOptions: NewDocumentOptionsResolver = (
  prev,
  {creationContext},
) => {
  // A document's own menus (a reference's "Create new") never offer it.
  if (isOn() && creationContext.type !== 'document') return prev
  return prev.filter((item) => !item.templateId.endsWith(AS_VARIANT_SUFFIX))
}

const AddVariantAction: DocumentActionComponent = (props) => {
  const on = useChoice(ROW) === 'A'
  const router = useRouter()
  if (!on || (!props.published && !props.draft)) return null
  return {
    label: 'Add variant',
    onHandle: () => {
      router.navigateIntent('edit', {id: props.id, type: props.type, inspect: INVENTORY_INSPECTOR})
    },
  }
}
AddVariantAction.action = undefined
AddVariantAction.displayName = 'AddVariantAction'

export const addVariantActions: DocumentActionsResolver = (prev) => {
  const publishAt = prev.findIndex((action) => action.action === 'publish')
  const at = publishAt < 0 ? prev.length : publishAt + 1
  return [...prev.slice(0, at), AddVariantAction, ...prev.slice(at)]
}

/** Reads the template and type out of an intent link (`/intent/create/template=book--as-variant;type=book/`). */
function readIntent(href: string): {type: string; template: string} | null {
  const path = decodeURIComponent(new URL(href, window.location.origin).pathname)
  const segment = path.split('/intent/create/')[1]?.split('/')[0]
  if (!segment) return null
  const params = Object.fromEntries(
    segment.split(';').map((pair) => {
      const [key, ...rest] = pair.split('=')
      return [key, rest.join('=')]
    }),
  )
  return params.type && params.template ? {type: params.type, template: params.template} : null
}

/** Mounted once in the layout. Takes the "as a variant…" clicks while the row is on A; renders nothing. */
export function AsVariantCreateHost() {
  const on = useChoice(ROW) === 'A'
  const client = useClient({apiVersion: 'X'})
  const templates = useTemplates()
  const router = useRouter()
  const toast = useToast()
  const dataset = useDataset()

  useEffect(() => {
    if (!on) return undefined
    const create = async (type: string) => {
      if (dataset === STOPGAP_DATASET) {
        router.navigateIntent('create', {type, template: type})
        toast.push({
          closable: true,
          status: 'info',
          title: 'Opened as a new document',
          description: `Saving a draft first would write to ${STOPGAP_DATASET}, which this studio only reads. Once it is saved, use Add variant in its actions.`,
        })
        return
      }
      const id = crypto.randomUUID()
      const base = templates.find((template) => template.id === type)
      const initial = base && typeof base.value === 'object' ? base.value : {}
      await client.create({...initial, _id: `drafts.${id}`, _type: type})
      router.navigateIntent('edit', {id, type, inspect: INVENTORY_INSPECTOR})
    }
    const onClick = (event: MouseEvent) => {
      // A modified click keeps its browser meaning (a new tab opens the template as a plain new document).
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return
      const item = (event.target as Element | null)?.closest<HTMLAnchorElement>(
        `a[href*="${AS_VARIANT_SUFFIX}"]`,
      )
      const intent = item ? readIntent(item.getAttribute('href') ?? '') : null
      if (!intent || !intent.template.endsWith(AS_VARIANT_SUFFIX)) return
      event.preventDefault()
      event.stopPropagation()
      event.stopImmediatePropagation()
      // Close the menu the item sits in, as any choice would.
      item?.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true}))
      create(intent.type).catch((err: unknown) => {
        toast.push({
          closable: true,
          description: err instanceof Error ? err.message : String(err),
          status: 'error',
          title: 'Could not create the document',
        })
      })
    }
    window.addEventListener('click', onClick, true)
    return () => window.removeEventListener('click', onClick, true)
  }, [client, dataset, on, router, templates, toast])

  return null
}

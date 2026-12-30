import {type SanityClient} from '@sanity/client'
import {DocumentIcon} from '@sanity/icons/Document'
import {createContext, type ReactNode, use, useEffect, useId, useMemo, useState} from 'react'
import {
  type PerspectiveStack,
  type PreviewProps,
  type Schema,
  type SchemaType,
  useClient,
  useSchema,
} from 'sanity'
import {
  getVersionFromId,
  isDraftId,
  createSearch,
  DEFAULT_STUDIO_CLIENT_OPTIONS,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver'
import {
  SanityDefaultPreview,
  useValuePreview,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {Box} from 'ui5'

import {getDocumentTypeNames} from '../../util/documentTypes'
import {Combobox} from '../Combobox'

/** Wait for a pause in typing before the dataset is queried */
const SEARCH_DEBOUNCE_MS = 300
/** Enough rows to pick from, not the reference picker's full page */
const SEARCH_LIMIT = 20
/** A document-id field is one grid column. Its list is wider, so a preview title fits. */
const LIST_MIN_WIDTH = '280px'

const SearchClientContext = createContext<SanityClient | null>(null)

/**
 * The client the document-id search reads with: the tab's dataset and perspective. Without one,
 * the search uses the workspace client.
 */
export function DocumentIdSearchClient({
  client,
  children,
}: {
  client: SanityClient | null
  children: ReactNode
}) {
  return <SearchClientContext value={client}>{children}</SearchClientContext>
}

interface DocumentHit {
  id: string
  type: string
}

interface DocumentIdInputProps {
  id?: string
  label?: string
  /**
   * Document types the query limits this id to. Absent, or empty: every document type in the
   * schema.
   */
  documentTypes: string[] | undefined
  value: unknown
  /** What an emptied input sends: nothing for a param, an empty string for a list item */
  empty: unknown
  disabled: boolean
  invalid?: string
  placeholder: string
  onChange: (value: unknown) => void
}

function toText(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function isPreviewMedia(media: unknown): media is NonNullable<PreviewProps['media']> {
  return typeof media === 'object' && media !== null && !Array.isArray(media)
}

function previewMedia(media: unknown): Pick<PreviewProps, 'imageUrl' | 'media'> {
  if (typeof media === 'string' && /^https?:\/\//.test(media)) return {imageUrl: media}
  if (isPreviewMedia(media)) return {media}
  return {}
}

const PUBLISHED_PERSPECTIVE: PerspectiveStack = []
const DRAFTS_PERSPECTIVE: PerspectiveStack = ['drafts']

/** The perspective that sees the document an id names. A preview without one only sees published. */
function previewPerspective(id: string): PerspectiveStack {
  if (isDraftId(id)) return DRAFTS_PERSPECTIVE
  const release = getVersionFromId(id)
  return release ? [release] : PUBLISHED_PERSPECTIVE
}

function searchTypes(schema: Schema, documentTypes: string[] | undefined): SchemaType[] {
  const names =
    documentTypes && documentTypes.length > 0 ? documentTypes : getDocumentTypeNames(schema)
  return names.flatMap((name) => {
    const type = schema.get(name)
    return type ? [type] : []
  })
}

function toHits(result: {hits: {hit: {_id: string; _type: string}}[]}): DocumentHit[] {
  const seen = new Set<string>()
  const hits: DocumentHit[] = []
  for (const {hit} of result.hits) {
    if (!hit?._id || !hit._type || seen.has(hit._id)) continue
    seen.add(hit._id)
    hits.push({id: hit._id, type: hit._type})
  }
  return hits
}

function DocumentIdOptionRow({id, typeName}: {id: string; typeName: string}) {
  const schema = useSchema()
  const schemaType = schema.get(typeName)
  const value = useMemo(() => ({_id: id, _type: typeName}), [id, typeName])
  const perspectiveStack = useMemo(() => previewPerspective(id), [id])
  const {value: preview} = useValuePreview({perspectiveStack, schemaType, value})
  const title = typeof preview?.title === 'string' && preview.title ? preview.title : id
  return (
    <Box padding={2}>
      <SanityDefaultPreview
        icon={schemaType?.icon ?? DocumentIcon}
        layout="compact"
        subtitle={title === id ? schemaType?.title : id}
        title={title}
        {...previewMedia(preview?.media)}
      />
    </Box>
  )
}

function renderDocumentIdOption(hit: DocumentHit) {
  return <DocumentIdOptionRow id={hit.id} typeName={hit.type} />
}

function getHitId(hit: DocumentHit): string {
  return hit.id
}

/**
 * Documents of the selected dataset to pick an id from, the way Structure's reference picker
 * searches. The search only reads. Typing any other text is still sent, for testing.
 */
export function DocumentIdInput(props: DocumentIdInputProps) {
  const {id, label, documentTypes, value, empty, disabled, invalid, placeholder, onChange} = props
  const fallbackId = useId()
  const schema = useSchema()
  const providedClient = use(SearchClientContext)
  const workspaceClient = useClient(DEFAULT_STUDIO_CLIENT_OPTIONS)
  const client = providedClient ?? workspaceClient
  const text = toText(value)
  const types = useMemo(() => searchTypes(schema, documentTypes), [documentTypes, schema])
  const [hits, setHits] = useState<DocumentHit[]>([])
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState<string | null>(null)
  const [settledQuery, setSettledQuery] = useState<string | null>(null)
  // What this field last wrote. When the value differs, something outside cleared or replaced it,
  // and the search for the text typed before it is dropped.
  const [written, setWritten] = useState(text)
  if (text !== written) {
    setWritten(text)
    setQuery(null)
  }
  // Typing searches what was typed; opening the list without typing searches the field's text
  const searchText = query ?? (open ? text : null)
  const activeQuery = searchText?.trim() || null
  const [hitsFor, setHitsFor] = useState<string | null>(activeQuery)
  if (activeQuery !== hitsFor) {
    setHitsFor(activeQuery)
    setHits([])
    setSettledQuery(null)
  }
  const loading = activeQuery !== null && types.length > 0 && settledQuery !== activeQuery

  useEffect(() => {
    if (!activeQuery || types.length === 0) return undefined
    let active = true
    let subscription: {unsubscribe: () => void} | undefined
    const timer = setTimeout(() => {
      if (!active) return
      // Read only: `createSearch` fetches a GROQ query. It never mutates.
      const search = createSearch(types, client, {tag: 'vision.document-id'})
      const {perspective, variant} = client.config()
      subscription = search(activeQuery, {
        limit: SEARCH_LIMIT,
        perspective,
        ...(typeof variant === 'string' && variant !== '' ? {variant} : {}),
      }).subscribe({
        next: (result) => {
          if (!active) return
          setHits(toHits(result))
          setSettledQuery(activeQuery)
        },
        error: () => {
          if (!active) return
          setHits([])
          setSettledQuery(activeQuery)
        },
      })
    }, SEARCH_DEBOUNCE_MS)
    return () => {
      active = false
      clearTimeout(timer)
      subscription?.unsubscribe()
    }
  }, [activeQuery, client, types])

  return (
    <Combobox
      aria-label={label}
      customValidity={invalid}
      disabled={disabled}
      getOptionValue={getHitId}
      id={id ?? fallbackId}
      loading={loading}
      onChange={(next) => {
        if (next === text) return
        setWritten(next)
        onChange(next === '' ? empty : next)
      }}
      onOpenChange={setOpen}
      onQueryChange={setQuery}
      // The dataset search already matched title, preview and id, so the hits are not filtered
      // again: that would hide a title match whose id does not contain the query
      options={hits}
      placeholder={placeholder}
      popoverMinWidth={LIST_MIN_WIDTH}
      renderOption={renderDocumentIdOption}
      value={text}
    />
  )
}

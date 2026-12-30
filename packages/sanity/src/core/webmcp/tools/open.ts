import {type Path} from '@sanity/types'
import {fromString, resolveKeyedPath, toString} from '@sanity/util/paths'
import {timer} from 'rxjs'
import {filter, map} from 'rxjs/operators'
import {type SearchParam} from 'sanity/router'

import {getValueAtPath} from '../../field/paths/helpers'
import {getPerspectiveParam} from '../../perspective/useSetPerspective'
import {isRecord} from '../../util/isRecord'
import {isCardinalityOneRelease} from '../../util/releaseUtils'
import {CapabilityError} from '../errors'
import {
  type AgentToolFactory,
  type CapabilityDocumentSnapshot,
  type WebMcpRuntime,
  type WebMcpStudioState,
} from '../types'
import {getActiveTool, getPresentationTools, isPresentationTool} from './presentationTools'
import {readFirst} from './readFirst'
import {readText} from './readInput'
import {readLocations} from './readLocations'
import {resolveDocument} from './resolveDocument'
import {clipText} from './resultBudget'
import {getDocumentType, getTypeAtPath} from './schemaPath'
import {assertVersion, findRelease, getPerspectiveStack, getSelectedVariantName} from './versions'

const VISIBLE_TIMEOUT_MS = 5000
const POLL_INTERVAL_MS = 50

type IntentParams = Record<string, string>

/** An empty value removes the param from the URL. */
const getPerspectiveParams = (state: WebMcpStudioState, version: string | undefined) => {
  if (version === undefined) return {}
  const defaultPerspective = state.workspace.document.drafts?.enabled ? 'drafts' : 'published'
  return {
    perspective: getPerspectiveParam(version, defaultPerspective),
    excludedPerspectives: '',
  }
}

/** Names the type of an array item instead of its key: `content.hero.title`. */
const toSchemaPath = (value: unknown, path: Path): string =>
  path
    .map((segment, index) => {
      if (typeof segment === 'string') return segment
      const item = getValueAtPath(value, path.slice(0, index + 1))
      return isRecord(item) && typeof item._type === 'string' ? item._type : ''
    })
    .filter(Boolean)
    .join('.')

/** Points at array items by key, because the form cannot focus an item by its position. */
const resolveFocusPath = (
  state: WebMcpStudioState,
  {current, type}: CapabilityDocumentSnapshot,
  path: string,
): string => {
  const invalid = new CapabilityError(
    'INVALID_INPUT',
    `There is nothing at "${clipText(path, 80)}" in this document. Check the path with studio_get_document.`,
  )
  const parse = (): Path => {
    try {
      return fromString(path)
    } catch {
      throw invalid
    }
  }
  const parsed = parse()
  const keyed = resolveKeyedPath(current, parsed)
  if (keyed.length !== parsed.length) throw invalid
  getTypeAtPath(getDocumentType(state, type), toSchemaPath(current, keyed))
  return toString(keyed)
}

/** `true` opens Presentation, `false` leaves it, and neither lets the current tool decide. */
const getModeParams = async (
  runtime: WebMcpRuntime,
  document: CapabilityDocumentSnapshot,
  {isPreview, signal}: {isPreview: boolean | undefined; signal: AbortSignal},
): Promise<IntentParams> => {
  if (isPreview === undefined) return {}
  if (!isPreview) return {mode: 'structure'}

  const state = runtime.getStudioState()
  const tools = getPresentationTools(state)
  if (tools.length === 0) {
    throw new CapabilityError(
      'NOT_FOUND',
      'This workspace has no preview. Leave out "preview" to open the document in the editor.',
    )
  }
  const [location] = await readLocations(runtime, document, {
    type: getDocumentType(state, document.type),
    perspectiveStack: getPerspectiveStack(state, document.version),
    variant: getSelectedVariantName(state),
    signal,
  })
  return {
    mode: 'presentation',
    presentation: location?.toolName ?? tools[0].name,
    ...(location ? {preview: location.href} : {}),
  }
}

interface ExpectedView {
  documentId: string
  version: string | undefined
  isPreview: boolean | undefined
}

const isViewOpen = (
  {getStudioState, openDocuments}: WebMcpRuntime,
  {documentId, version, isPreview}: ExpectedView,
): boolean => {
  const isPreviewOpen = isPresentationTool(getActiveTool(getStudioState()))
  if (isPreview !== undefined && isPreview !== isPreviewOpen) return false
  return openDocuments
    .getAll()
    .some(
      (document) =>
        document.documentId === documentId &&
        (version === undefined || document.version === version),
    )
}

const waitUntil = (isDone: () => boolean, signal: AbortSignal): Promise<boolean> =>
  readFirst(timer(0, POLL_INTERVAL_MS).pipe(map(isDone), filter(Boolean)), {
    signal,
    timeoutMs: VISIBLE_TIMEOUT_MS,
    fallback: false,
  })

const openVersion = async (runtime: WebMcpRuntime, version: string, signal: AbortSignal) => {
  const state = runtime.getStudioState()
  assertVersion(state, version)
  state.router.navigate({stickyParams: getPerspectiveParams(state, version)})
  const isSelected = await waitUntil(
    () => runtime.getStudioState().perspective.bundle === version,
    signal,
  )
  return {version, isSelected}
}

interface OpenDocumentRequest {
  documentId: string
  version: string | undefined
  path: string | undefined
  isPreview: boolean | undefined
  signal: AbortSignal
}

const openDocument = async (
  runtime: WebMcpRuntime,
  {documentId, version, path, isPreview, signal}: OpenDocumentRequest,
) => {
  const document = await resolveDocument(runtime, {documentId, version, signal})
  const state = runtime.getStudioState()
  const isPrefixedId = documentId !== document.id
  const target = version !== undefined || isPrefixedId ? document.version : undefined
  const focusPath = path ? resolveFocusPath(state, document, path) : undefined
  const modeParams = await getModeParams(runtime, document, {isPreview, signal})

  // The Studio shows a scheduled draft in the document's pane, not as the selected release
  const release = findRelease(state, target)
  const isScheduledDraft = release !== undefined && isCardinalityOneRelease(release)
  const params: IntentParams = {
    id: document.id,
    type: document.type,
    ...modeParams,
    ...(focusPath ? {path: focusPath} : {}),
    ...(isScheduledDraft && target ? {scheduledDraft: target} : {}),
  }
  const searchParams: SearchParam[] = Object.entries(
    getPerspectiveParams(state, isScheduledDraft ? 'drafts' : target),
  )
  const {router} = runtime.getStudioState()
  router.navigateUrl({path: router.resolveIntentLink('edit', params, searchParams)})

  const isVisible = await waitUntil(
    () => isViewOpen(runtime, {documentId: document.id, version: target, isPreview}),
    signal,
  )
  return {
    documentId: document.id,
    type: document.type,
    version: document.version,
    path: focusPath,
    previewPath: modeParams.preview,
    isVisible,
    ...(isVisible ? {} : {note: 'The Studio has not shown it yet. Check studio_get_context.'}),
    ...(isVisible && isPreview && !modeParams.preview
      ? {note: 'The preview is open, but the page this document appears on is not known.'}
      : {}),
  }
}

/**
 * `studio_open`: shows the user a document, a field in it, or another version.
 *
 * @internal
 */
export const createOpenTool: AgentToolFactory = (runtime) => ({
  name: 'studio_open',
  title: 'Open in the Studio',
  description:
    'Shows the user a document, on its own or beside the site preview, and can point to a field. With `version` it also switches the Studio to that version. Give only `version` to switch without opening a document. It moves the user, so use it when they ask to see something. It changes no content.',
  inputSchema: {
    type: 'object',
    properties: {
      documentId: {type: 'string', description: 'The document to open'},
      version: {
        type: 'string',
        description: '`drafts`, `published` or a release id. Leave out to keep what is selected',
      },
      path: {type: 'string', description: 'The field to go to: `seo.title` or `body[0]`'},
      preview: {
        type: 'boolean',
        description:
          '`true` opens it beside the site preview, `false` in the editor only. Leave out to stay in the current tool',
      },
    },
  },
  effect: 'none',
  isOutputUntrusted: true,
  execute: async (input, {signal = new AbortController().signal}) => {
    const documentId = readText(input, 'documentId')
    const version = readText(input, 'version')
    const path = readText(input, 'path')
    const isPreview = typeof input.preview === 'boolean' ? input.preview : undefined

    if (documentId) return openDocument(runtime, {documentId, version, path, isPreview, signal})
    if (path || isPreview !== undefined) {
      throw new CapabilityError('INVALID_INPUT', '"path" and "preview" need a "documentId"')
    }
    if (version) return openVersion(runtime, version, signal)
    throw new CapabilityError('INVALID_INPUT', 'Give a "documentId", a "version" or both')
  },
})

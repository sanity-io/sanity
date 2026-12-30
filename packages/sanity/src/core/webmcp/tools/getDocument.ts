import {type SanityDocument} from '@sanity/types'
import {fromString, toString} from '@sanity/util/paths'
import {defer} from 'rxjs'
import {filter} from 'rxjs/operators'

import {getValueAtPath} from '../../field/paths/helpers'
import {getOrCreateDocumentVersionsObservable} from '../../releases/hooks/useDocumentVersions'
import {resolveVersionSystem} from '../../releases/util/resolveVersionSystem'
import {isAgentBundleName} from '../../store/agent/createAgentBundlesStore'
import {getVersionFromId} from '../../util/draftUtils'
import {getDocumentVersionVariantId} from '../../util/getDocumentVersionVariant'
import {getVariantId} from '../../variants/tool/util'
import {validateRevision} from '../documents/validateRevision'
import {CapabilityError} from '../errors'
import {
  type AgentToolFactory,
  type CapabilityDocumentSnapshot,
  type WebMcpRuntime,
  type WebMcpStudioState,
} from '../types'
import {getPreviewStore} from './getPreviewStore'
import {readFirst} from './readFirst'
import {readInteger, readOffset, readRequiredText, readText} from './readInput'
import {readLocations} from './readLocations'
import {readPreview} from './readPreview'
import {resolveExistingDocument} from './resolveDocument'
import {clipText, fitList, getJsonLength, MAX_RESULT_LENGTH, sliceText} from './resultBudget'
import {getDocumentType} from './schemaPath'
import {
  findRelease,
  getPerspectiveStack,
  getSelectedVariantName,
  summarizeRelease,
} from './versions'

const MAX_LENGTH = 20_000
const MIN_LENGTH = 500
const MAX_MESSAGE_LENGTH = 120
const MAX_NAMES_LENGTH = 200
/** Each list beside the fields gets at most this share of the result. */
const LIST_SHARE = 0.17
/** For `notShown`, its hint and the keys around the fields. */
const NOTES_LENGTH = 330
const SYNC_TIMEOUT_MS = 1000
const VERSIONS_TIMEOUT_MS = 5000
const VALIDATION_TIMEOUT_MS = 5000

type ReadDocument = CapabilityDocumentSnapshot & {current: SanityDocument}

/** The editor shows the draft or published values until someone changes the document in `version`. */
const getValuesFrom = ({version, current, draft, published}: ReadDocument) => {
  if (version !== 'drafts' && current._id === draft?._id) return {valuesFrom: 'drafts'}
  if (version !== 'published' && current._id === published?._id) return {valuesFrom: 'published'}
  return {}
}

const readVersions = async (
  state: WebMcpStudioState,
  document: ReadDocument,
  signal: AbortSignal,
): Promise<unknown[]> => {
  const {projectId, dataset} = state.workspace
  const releases = [...state.releases.values()]
  const found = await readFirst(
    getOrCreateDocumentVersionsObservable({
      documentPreviewStore: getPreviewStore(state),
      publishedId: document.id,
      projectId,
      dataset,
    }).pipe(filter(({loading}) => !loading)),
    {signal, timeoutMs: VERSIONS_TIMEOUT_MS, fallback: null},
  )
  return (found?.versions ?? [])
    .filter(({_id}) => _id !== document.current._id)
    .map((stub) => {
      const system = resolveVersionSystem(stub, releases)
      const variantId = getDocumentVersionVariantId({_system: system})
      return {
        version: system.bundleId ?? 'published',
        variant: variantId && getVariantId(variantId),
      }
    })
    .filter(({version}) => !isAgentBundleName(version))
    .map(({version, variant}) => {
      const release = findRelease(state, version)
      if (!release) return {version, variant}
      const {id: _id, ...summary} = summarizeRelease(release)
      return {version, variant, ...summary}
    })
}

const readValidation = async (
  runtime: WebMcpRuntime,
  document: ReadDocument,
  signal: AbortSignal,
) => {
  const markers = await readFirst(
    defer(() => validateRevision(runtime, document, signal)),
    {signal, timeoutMs: VALIDATION_TIMEOUT_MS, fallback: null},
  )
  return (
    markers?.map(({level, path, message}) => ({
      level,
      path: toString(path),
      message: clipText(message, MAX_MESSAGE_LENGTH),
    })) ?? null
  )
}

/** `_rev` stays the same while edits wait to be saved, so an agent has to be told. */
const readHasUnsavedChanges = async (
  {documentStore}: WebMcpRuntime,
  {id, type, current}: ReadDocument,
  signal: AbortSignal,
): Promise<boolean> => {
  const isSaved = await readFirst(
    documentStore.pair.consistencyStatus(id, type, getVersionFromId(current._id)),
    {signal, timeoutMs: SYNC_TIMEOUT_MS, fallback: true},
  )
  return !isSaved
}

const readOverview = async (
  runtime: WebMcpRuntime,
  document: ReadDocument,
  {maxLength, signal}: {maxLength: number; signal: AbortSignal},
) => {
  const state = runtime.getStudioState()
  const type = getDocumentType(state, document.type)
  const variant = getSelectedVariantName(state)
  const perspective = getPerspectiveStack(state, document.version)

  const [preview, hasUnsavedChanges, versions, locations, validation] = await Promise.all([
    readPreview(state, document.current, {type, perspective, variant, signal, isComplete: true}),
    readHasUnsavedChanges(runtime, document, signal),
    readVersions(state, document, signal),
    readLocations(runtime, document, {type, perspectiveStack: perspective, variant, signal}),
    readValidation(runtime, document, signal),
  ])

  const listLength = Math.floor(maxLength * LIST_SHARE)
  const places = locations.map(({title, href}) => ({title: clipText(title, 60), href}))
  return {
    title: preview.title,
    previewError: preview.previewError,
    hasUnsavedChanges,
    ...fitList('versions', versions, listLength),
    ...fitList('locations', places, listLength),
    ...(validation
      ? fitList('validation', validation, listLength)
      : {validation: 'Still running. Ask again.'}),
  }
}

const isContentField = ([name]: [string, unknown]): boolean => !name.startsWith('_')

/** Takes every field that fits, also after one that does not. */
const readFields = ({current}: ReadDocument, maxLength: number) => {
  const fields: Record<string, unknown> = {}
  const notShown: string[] = []
  let length = 2
  for (const [name, value] of Object.entries(current).filter(isContentField)) {
    const fieldLength = getJsonLength(name) + getJsonLength(value) + 2
    if (length + fieldLength > maxLength) {
      notShown.push(name)
    } else {
      fields[name] = value
      length += fieldLength
    }
  }
  if (notShown.length === 0) return {fields}
  return {
    fields,
    ...fitList('notShown', notShown, MAX_NAMES_LENGTH),
    note: 'Too long for this result. Read them one at a time with `path`, or raise `maxLength`.',
  }
}

const parsePath = (path: string) => {
  try {
    return fromString(path)
  } catch {
    throw new CapabilityError('INVALID_INPUT', `"${clipText(path, 80)}" is not a valid path`)
  }
}

const readValue = (
  {current}: ReadDocument,
  {path, offset, maxLength}: {path: string; offset: number; maxLength: number},
) => {
  const value = getValueAtPath(current, parsePath(path))
  if (value === undefined) return {path, value: null, note: 'There is no value at this path.'}
  if (offset === 0 && getJsonLength(value) <= maxLength) return {path, value}

  const isText = typeof value === 'string'
  const text = isText ? value : JSON.stringify(value)
  const page = sliceText(text, {offset, maxLength})
  return {
    path,
    [isText ? 'text' : 'json']: page.text,
    length: text.length,
    nextOffset: page.nextOffset,
  }
}

/**
 * `studio_get_document`: one version of a document, as the editor shows it.
 *
 * @internal
 */
export const createGetDocumentTool: AgentToolFactory = (runtime) => ({
  name: 'studio_get_document',
  title: 'Read a document',
  description:
    'Returns a document as the editor shows it, with the `version` and `revision` read, its other versions, where it appears on the site, and validation problems. `valuesFrom` means that `version` has no copy yet, and shows the values of another one. Fields that do not fit are named in `notShown`: read them with `path`.',
  inputSchema: {
    type: 'object',
    properties: {
      documentId: {type: 'string', description: 'The id of the document'},
      version: {
        type: 'string',
        description:
          '`drafts`, `published` or a release id. Defaults to what the user has selected',
      },
      path: {type: 'string', description: 'Return only this value: `body` or `body[_key=="a"]`'},
      offset: {type: 'integer', description: 'With `path`: `nextOffset` of the previous call'},
      maxLength: {
        type: 'integer',
        description: `Characters to return, ${MIN_LENGTH} to ${MAX_LENGTH}. Defaults to ${MAX_RESULT_LENGTH}`,
      },
    },
    required: ['documentId'],
  },
  effect: 'none',
  isOutputUntrusted: true,
  execute: async (input, {signal = new AbortController().signal}) => {
    const documentId = readRequiredText(input, 'documentId')
    const path = readText(input, 'path')
    const offset = readOffset(input)
    const maxLength = readInteger(input, 'maxLength', {
      min: MIN_LENGTH,
      max: MAX_LENGTH,
      fallback: MAX_RESULT_LENGTH,
    })

    const document = await resolveExistingDocument(runtime, {
      documentId,
      version: readText(input, 'version'),
      signal,
    })
    const identity = {
      documentId: document.id,
      type: document.type,
      version: document.version,
      ...getValuesFrom(document),
      revision: document.revision,
    }
    if (path) {
      const valueLength = maxLength - getJsonLength(identity) - getJsonLength(path) - 80
      return {...identity, ...readValue(document, {path, offset, maxLength: valueLength})}
    }

    const overview = {...identity, ...(await readOverview(runtime, document, {maxLength, signal}))}
    const fieldsLength = maxLength - getJsonLength(overview) - NOTES_LENGTH
    return {...overview, ...readFields(document, fieldsLength)}
  },
})

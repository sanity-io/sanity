import {resolvePreviewLocationRoute} from '../../../presentation/preview/resolvePreviewLocationRoute'
import {isRecord} from '../../util/isRecord'
import {type AgentToolFactory, type OpenDocument, type WebMcpStudioState} from '../types'
import {getActiveTool, isPresentationTool} from './presentationTools'
import {readOffset} from './readInput'
import {clipText, fitItems, getJsonLength, MAX_RESULT_LENGTH, paginate} from './resultBudget'
import {findRelease, summarizeRelease, summarizeSelectedVariant} from './versions'

const MAX_PATH_LENGTH = 200
const MAX_OPEN_DOCUMENTS_LENGTH = 500

const readSearchParam = (state: unknown, name: string): string | undefined => {
  const params: unknown = isRecord(state) ? state._searchParams : undefined
  const pair: unknown = Array.isArray(params)
    ? params.find((param: unknown) => Array.isArray(param) && param[0] === name)
    : undefined
  return Array.isArray(pair) && typeof pair[1] === 'string' ? pair[1] : undefined
}

/** The page the preview shows, without the secret that a preview URL may carry. */
const getPreviewPath = ({workspace, router}: WebMcpStudioState): string | null => {
  const tool = getActiveTool({workspace, router})
  if (!tool || !isPresentationTool(tool)) return null

  const preview =
    readSearchParam(router.state, 'preview') ?? readSearchParam(router.state[tool.name], 'preview')
  if (!preview) return null
  try {
    return clipText(resolvePreviewLocationRoute(preview, location.origin), MAX_PATH_LENGTH)
  } catch {
    return null
  }
}

const summarizeOpenDocument = (document: OpenDocument) => {
  const {documentId, documentType, version, variant} = document
  return {
    documentId,
    type: documentType,
    version,
    ...(variant ? {variant} : {}),
    focusedPath: document.getFocusPath(),
  }
}

/**
 * `studio_get_context`: where the user is, and the ids an agent needs to go on.
 *
 * @internal
 */
export const createGetContextTool: AgentToolFactory = ({getStudioState, openDocuments}) => ({
  name: 'studio_get_context',
  title: 'Get Studio context',
  description:
    'Returns what the user has open in Sanity Studio: workspace, user, selected release and variant, tool, preview page, and open documents with the field focused last. Also lists the active releases. Call it first, and again after the user may have moved on.',
  inputSchema: {
    type: 'object',
    properties: {
      offset: {type: 'integer', description: 'Releases to skip: `releases.nextOffset`'},
    },
  },
  effect: 'none',
  isOutputUntrusted: true,
  execute: (input) => {
    const offset = readOffset(input)
    const state = getStudioState()
    const {name, title, basePath, projectId, dataset, currentUser} = state.workspace
    const tool = getActiveTool(state)
    const selected = findRelease(state, state.perspective.selectedReleaseId)
    const open = openDocuments.getAll().map(summarizeOpenDocument)
    const shown = fitItems(open, MAX_OPEN_DOCUMENTS_LENGTH)

    const context = {
      workspace: {name, title, basePath, projectId, dataset},
      user: currentUser && {
        id: currentUser.id,
        name: currentUser.name,
        roles: currentUser.roles.map((role) => role.name),
      },
      perspective: state.perspective.bundle,
      release: selected ? summarizeRelease(selected) : null,
      variant: summarizeSelectedVariant(state),
      tool: tool ? {name: tool.name, title: tool.title} : null,
      previewPath: getPreviewPath(state),
      openDocuments: shown,
      ...(shown.length < open.length ? {openDocumentsTotal: open.length} : {}),
    }

    const releases = [...state.releases.values()].map((release) => {
      const {id, title: releaseTitle} = summarizeRelease(release)
      return {id, title: releaseTitle}
    })
    const paging = {total: releases.length, nextOffset: releases.length}
    const maxLength = MAX_RESULT_LENGTH - getJsonLength({...context, releases: paging}) - 12
    return {
      ...context,
      releases: {total: releases.length, ...paginate(releases, {offset, maxLength})},
    }
  },
})

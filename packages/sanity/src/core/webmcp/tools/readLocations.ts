import {type StackablePerspective} from '@sanity/client'
import {type ObjectSchemaType} from '@sanity/types'
import {of} from 'rxjs'
import {catchError} from 'rxjs/operators'

import {observeDocumentLocations} from '../../../presentation/observeDocumentLocations'
import {type CapabilityDocumentSnapshot, type WebMcpRuntime} from '../types'
import {getPreviewStore} from './getPreviewStore'
import {getPresentationTools} from './presentationTools'
import {readFirst} from './readFirst'

const TIMEOUT_MS = 3000

/** @internal */
export interface ToolLocation {
  toolName: string
  title: string
  href: string
}

interface ReadLocationsOptions {
  type: ObjectSchemaType
  perspectiveStack: StackablePerspective[]
  variant: string | undefined
  signal: AbortSignal
}

/**
 * Where the document is shown on the site, according to every Presentation tool. A resolver that
 * fails or does not answer gives none: the locations are never worth failing a call for.
 *
 * @internal
 */
export const readLocations = async (
  {getStudioState, documentStore}: Pick<WebMcpRuntime, 'getStudioState' | 'documentStore'>,
  document: Pick<CapabilityDocumentSnapshot, 'id' | 'version'>,
  {type, perspectiveStack, variant, signal}: ReadLocationsOptions,
): Promise<ToolLocation[]> => {
  const state = getStudioState()
  const isRelease = document.version !== 'drafts' && document.version !== 'published'

  const readTool = async ({name, options}: ReturnType<typeof getPresentationTools>[number]) => {
    try {
      const locations$ = observeDocumentLocations({
        id: document.id,
        type,
        version: isRelease ? document.version : undefined,
        // oxlint-disable-next-line typescript/no-deprecated -- Presentation still supports `locate`
        resolvers: options?.resolve?.locations ?? options?.locate,
        perspectiveStack,
        variant,
        documentStore,
        documentPreviewStore: getPreviewStore(state),
      })
      if (!locations$) return []
      const resolved = await readFirst(locations$.pipe(catchError(() => of(null))), {
        signal,
        timeoutMs: TIMEOUT_MS,
        fallback: null,
      })
      return (resolved?.locations ?? []).map(({title, href}) => ({toolName: name, title, href}))
    } catch {
      signal.throwIfAborted()
      return []
    }
  }

  return (await Promise.all(getPresentationTools(state).map(readTool))).flat()
}

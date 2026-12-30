import {useToast} from '@sanity/ui/toast'
import {type MouseEvent, useEffect} from 'react'
import {catchError, concatMap, firstValueFrom, from, map, type Observable, of, timeout} from 'rxjs'

import {type DocumentPreviewStore} from '../../preview/documentPreviewStore'
import {useDocumentPreviewStore} from '../../store/datastores'
import {webmcpLocaleNamespace} from '../i18n'
import {type AgentChange} from '../runtime/runCapability'
import {type WebMcpStudioState} from '../types'

const TITLE_TIMEOUT_MS = 2_000

type ChangedDocument = NonNullable<AgentChange['document']>

const readTitle = (
  {id, type, version}: ChangedDocument,
  {observeForPreview}: DocumentPreviewStore,
  {workspace}: WebMcpStudioState,
): Promise<string | undefined> => {
  const schemaType = workspace.schema.get(type)
  if (!schemaType) return Promise.resolve(undefined)

  return firstValueFrom(
    observeForPreview({_id: id}, schemaType, {perspective: [version]}).pipe(
      map(({snapshot}) => (typeof snapshot?.title === 'string' ? snapshot.title : undefined)),
      timeout(TITLE_TIMEOUT_MS),
      catchError(() => of(undefined)),
    ),
    {defaultValue: undefined},
  )
}

interface AgentChangeToastsProps {
  changes$: Observable<AgentChange>
  getStudioState: () => WebMcpStudioState
}

/**
 * Tells the user what an agent did, with a link to the document.
 *
 * @internal
 */
export const AgentChangeToasts = ({changes$, getStudioState}: AgentChangeToastsProps) => {
  const {push} = useToast()
  const previewStore = useDocumentPreviewStore()

  useEffect(() => {
    const createLink = async (document: ChangedDocument) => {
      const state = getStudioState()
      const {id, type, version} = document
      const title = await readTitle(document, previewStore, state)
      const path = state.router.resolveIntentLink('edit', {id, type}, [
        // An empty perspective is the default one, which shows drafts
        ['perspective', version === 'drafts' ? '' : version],
      ])
      const handleClick = (event: MouseEvent) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        getStudioState().router.navigateUrl({path})
      }
      return (
        <a href={path} onClick={handleClick}>
          {title || state.workspace.i18n.t(`${webmcpLocaleNamespace}:agent-change.open-document`)}
        </a>
      )
    }

    const showToast = async ({title, document}: AgentChange) => {
      const {i18n} = getStudioState().workspace
      await i18n.loadNamespaces([webmcpLocaleNamespace])
      push({
        closable: true,
        status: 'info',
        title: i18n.t(`${webmcpLocaleNamespace}:agent-change.title`, {capability: title}),
        description: document && (await createLink(document)),
      })
    }

    const subscription = changes$
      .pipe(
        concatMap((change) =>
          from(showToast(change)).pipe(
            catchError((error) => {
              console.error('Could not show what an agent changed', error)
              return of(undefined)
            }),
          ),
        ),
      )
      .subscribe()
    return () => subscription.unsubscribe()
  }, [changes$, getStudioState, previewStore, push])

  return null
}

import {useToast} from '@sanity/ui/toast'
import {lazy, Suspense, use, useState} from 'react'
import {WebMcpRuntimeContext} from 'sanity/_singletons'

import {ErrorBoundary} from '../../../ui-components/errorBoundary/ErrorBoundary'
import {
  type DocumentActionDescription,
  type DocumentActionProps,
} from '../../config/document/actions'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {getDefaultVariant} from '../../perspective/getDefaultVariant'
import {usePerspective} from '../../perspective/usePerspective'
import {isGoingToUnpublish} from '../../releases/util/isGoingToUnpublish'
import {useWorkspace} from '../../studio/workspace'
import {getDocumentVersionVariantId} from '../../util/getDocumentVersionVariant'
import {createSnapshot} from '../documents/createSnapshot'
import {webmcpLocaleNamespace} from '../i18n'
import {type Capability, type CapabilityOutcome} from '../types'
import {checkAvailability} from './checkAvailability'

const InputDialog = lazy(() => import('./InputDialog.lazy'))

/** The user caused these, so there is nothing to tell them. */
const EXPECTED_REFUSALS: ReadonlySet<string> = new Set(['USER_DECLINED', 'ABORTED'])

/** Whether the document on screen is one that `runCapability` accepts for writing. */
const isVersionEditable = (
  {scopeId, version, draft, published, liveEditSchemaType}: DocumentActionProps,
  isPublishedSelected: boolean,
): boolean => {
  if (scopeId) {
    return version !== null && !isGoingToUnpublish(version) && !getDocumentVersionVariantId(version)
  }
  if (liveEditSchemaType) return Boolean(published) && !draft
  return !isPublishedSelected && Boolean(draft ?? published)
}

/**
 * Offers a capability as an action on the document in the pane, for the version that the pane shows.
 *
 * @internal
 */
export const useCapabilityDocumentAction = (
  capability: Capability,
  props: DocumentActionProps,
): DocumentActionDescription => {
  const {title, effect, input: fields, surfaces} = capability
  const {id, type, scopeId, ready, initialValueResolved} = props
  const {t} = useTranslation(webmcpLocaleNamespace)
  const {push} = useToast()
  const {currentUser} = useWorkspace()
  const {selectedPerspectiveName, selectedVariantNames} = usePerspective()
  const runtime = use(WebMcpRuntimeContext)
  const [isRunning, setIsRunning] = useState(false)
  // The form belongs to the version it was opened for, so it must not submit to another one
  const [formVersion, setFormVersion] = useState<string | null>(null)

  const isPublishedSelected = selectedPerspectiveName === 'published'
  const version = scopeId ?? (isPublishedSelected ? 'published' : 'drafts')

  const report = (outcome: CapabilityOutcome) => {
    switch (outcome.status) {
      case 'completed':
        push({
          closable: true,
          status: 'success',
          title: t('action.result-completed', {capability: title}),
        })
        return
      case 'needs_user':
        push({
          closable: true,
          status: 'info',
          title: t('action.result-needs-user', {capability: title}),
          description: outcome.message,
        })
        return
      case 'unknown':
        push({
          closable: true,
          status: 'warning',
          title: t('action.result-unknown', {capability: title}),
          description: outcome.message,
        })
        return
      default:
        if (EXPECTED_REFUSALS.has(outcome.code)) return
        push({
          closable: true,
          status: 'error',
          title: t('action.result-blocked', {capability: title}),
          description: outcome.message,
        })
    }
  }

  const getAvailability = () => {
    if (!ready || !initialValueResolved) return {available: false as const, message: undefined}
    // A variant has a document of its own, which capabilities cannot reach
    const isVariant = getDefaultVariant(selectedVariantNames) !== undefined
    if (isVariant) return {available: false as const, message: t('action.not-editable')}
    if (effect !== 'none') {
      if (!props.draft && !props.published && !props.version) {
        return {available: false as const, message: t('action.no-document')}
      }
      if (!isVersionEditable(props, isPublishedSelected)) {
        return {available: false as const, message: t('action.not-editable')}
      }
    }
    return checkAvailability(capability, {document: createSnapshot(version, props), currentUser})
  }

  const {tone, icon} = surfaces?.documentAction || {}
  const action = {label: title, tone, icon}
  if (!runtime) return {...action, disabled: true}

  const run = async (input: Record<string, unknown>): Promise<CapabilityOutcome> => {
    setIsRunning(true)
    const outcome = await runtime.runCapability({
      capability,
      surface: 'documentAction',
      input,
      target: {documentId: id, documentType: type, version},
      signal: new AbortController().signal,
    })
    setIsRunning(false)
    return outcome
  }

  /** The form stays open when nothing was changed, and shows the reason itself. */
  const handleSubmit = async (input: Record<string, unknown>) => {
    const outcome = await run(input)
    if (outcome.status === 'blocked') return outcome
    setFormVersion(null)
    report(outcome)
    return outcome
  }

  const handleFormError = ({error}: {error: Error}) => {
    console.error(`The input form of the capability "${capability.name}" failed`, error)
    setFormVersion(null)
    push({
      closable: true,
      status: 'error',
      title: t('input.unavailable', {capability: title}),
    })
  }

  const availability = getAvailability()
  return {
    ...action,
    disabled: isRunning || !availability.available,
    title: availability.available ? undefined : availability.message,
    onHandle: async () => {
      if (fields.length > 0) setFormVersion(version)
      else report(await run({}))
    },
    dialog: formVersion === version && {
      type: 'custom',
      component: (
        <ErrorBoundary onCatch={handleFormError}>
          <Suspense fallback={null}>
            <InputDialog
              capability={capability}
              onClose={() => setFormVersion(null)}
              onSubmit={handleSubmit}
              runtime={runtime}
            />
          </Suspense>
        </ErrorBoundary>
      ),
    },
  }
}

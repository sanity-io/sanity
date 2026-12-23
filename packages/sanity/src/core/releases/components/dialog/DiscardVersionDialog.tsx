import {getVersionNameFromId, type VersionId} from '@sanity/id-utils'
import {useToast} from '@sanity/ui/toast'
import {useCallback, useRef, useState} from 'react'
import {Text, Box, Flex} from 'ui5'

import {Dialog} from '../../../../ui-components/dialog/Dialog'
import {LoadingBlock} from '../../../components/loadingBlock/LoadingBlock'
import {useDocumentOperation} from '../../../hooks/useDocumentOperation'
import {useSchema} from '../../../hooks/useSchema'
import {getPairTarget, useTargetDocumentState} from '../../../hooks/useTargetDocumentState'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'
import {type TargetPerspective} from '../../../perspective/types'
import {Preview} from '../../../preview/components/Preview'
import {getPublishedId, getVersionFromId, isDraftId, isVersionId} from '../../../util/draftUtils'
import {releasesLocaleNamespace} from '../../i18n'

/**
 * @internal
 */
export function DiscardVersionDialog(props: {
  onClose: () => void
  versionId: string
  documentType: string
  fromPerspective: string | TargetPerspective
  isGoingToUnpublish: boolean
  /**
   * Whether the dialog pushes its own failure toast. Callers rendered inside the document pane
   * should leave this off: `DocumentOperationResults` already toasts the same operation events
   * there, so the dialog would duplicate them. Defaults to `true` for the release tool, which
   * has no such listener.
   */
  showCompletionToasts?: boolean
}): React.JSX.Element {
  const {
    onClose,
    versionId,
    documentType,
    fromPerspective,
    isGoingToUnpublish,
    showCompletionToasts = true,
  } = props
  const {t} = useTranslation(releasesLocaleNamespace)
  const {t: coreT} = useTranslation()
  const publishedId = getPublishedId(versionId)
  const targetDocumentState = useTargetDocumentState(publishedId)
  // Discarding a version must target the bundle encoded in `versionId`, not the globally selected
  // perspective: the dialog is opened from version chips and the release tool's document table,
  // where the selected perspective can be a different release (or the drafts pair) and would
  // discard the wrong document.
  // `|| undefined` so a malformed version id (no bundle segment) falls back to the perspective
  // target below rather than checking out an empty scope.
  const discardScopeId = (isVersionId(versionId) && getVersionFromId(versionId)) || undefined
  // Only the draft case follows the selected perspective, so that discarding a draft targets the
  // variant-scoped version when a variant is selected. While that lookup resolves, confirming is
  // disabled below instead of silently operating on the base pair.
  const isTargetReady = Boolean(discardScopeId) || targetDocumentState.status === 'ready'
  const {discardChanges} = useDocumentOperation(
    publishedId,
    documentType,
    discardScopeId ?? getPairTarget(targetDocumentState),
  )
  const schema = useSchema()
  const toast = useToast()
  const [isDiscarding, setIsDiscarding] = useState(false)
  const discardType = isDraftId(versionId) ? 'draft' : 'release'
  const rawReleaseName =
    typeof fromPerspective === 'string' ? fromPerspective : fromPerspective.metadata.title
  const currentRelease = getVersionNameFromId(versionId as VersionId)
  const releaseName = rawReleaseName || coreT('release.placeholder-untitled-release')

  const schemaType = schema.get(documentType)

  const isDismissedRef = useRef(false)
  const handleDismiss = useCallback(() => {
    isDismissedRef.current = true
    onClose()
  }, [onClose])

  const handleDiscardVersion = useCallback(async () => {
    if (discardChanges.disabled) return

    setIsDiscarding(true)
    const outcome = await discardChanges.executeAsync()
    setIsDiscarding(false)

    // Replaced by a newer operation, so nothing was discarded: stay open to try again
    if (outcome.type === 'cancelled') return

    if (outcome.type === 'error' && showCompletionToasts) {
      toast.push({
        closable: true,
        status: 'error',
        title: coreT('release.action.discard-version.failure'),
        description: outcome.error.message,
      })
    }

    // After a dismissal, `onClose` would close any dialog the parent has opened since
    if (!isDismissedRef.current) onClose()
  }, [coreT, discardChanges, onClose, showCompletionToasts, toast])

  return (
    <Dialog
      id={'discard-version-dialog'}
      header={
        <Translate
          t={t}
          i18nKey={`discard-version-dialog.header-${discardType}`}
          values={{releaseTitle: releaseName}}
        />
      }
      onClose={handleDismiss}
      width={0}
      padding={false}
      footer={{
        cancelButton: {
          disabled: isDiscarding,
          onClick: handleDismiss,
        },
        confirmButton: {
          text: t(`discard-version-dialog.title-${discardType}`),
          onClick: handleDiscardVersion,
          disabled: isDiscarding || !isTargetReady || Boolean(discardChanges.disabled),
          loading: isDiscarding,
        },
      }}
    >
      <Flex gap={3} paddingX={3} marginBottom={2} flexDirection="column">
        {schemaType ? (
          <Preview
            value={{_id: isGoingToUnpublish ? publishedId : versionId}}
            schemaType={schemaType}
            // Resolve the preview under the perspective of what's being discarded:
            // the published doc when unpublishing, the drafts perspective when
            // discarding a draft, otherwise the release version. Without the
            // explicit 'drafts' stack a draft falls back to its published value
            // (or "Untitled" when none exists), so it wouldn't show the draft
            // being discarded.
            perspectiveStack={
              isGoingToUnpublish ? [] : discardType === 'draft' ? ['drafts'] : [currentRelease]
            }
          />
        ) : (
          <LoadingBlock />
        )}
        <Box paddingX={2} style={{maxWidth: '400px'}}>
          <Text size={1} muted as="div" trim={true}>
            <Translate
              t={t}
              i18nKey={`discard-version-dialog.description-${discardType}`}
              values={{releaseTitle: releaseName}}
            />
          </Text>
        </Box>
      </Flex>
    </Dialog>
  )
}

import {CheckboxInput} from '@astryxdesign/core/CheckboxInput'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type ReleaseDocument} from '@sanity/client'
import {RestoreIcon} from '@sanity/icons/Restore'
import {useTelemetry} from '@sanity/telemetry/react'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useState} from 'react'
import {useRouter} from 'sanity/router'

import {Button} from '../../../../../../ui-components/button/Button'
import {Dialog} from '../../../../../../ui-components/dialog/Dialog'
import {StudioCard, useStudioToast} from '../../../../../astryx'
import {TextWithTone} from '../../../../../components/textWithTone/TextWithTone'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'
import {Translate} from '../../../../../i18n/Translate'
import {ReleaseDetailLinkClicked, RevertRelease} from '../../../../__telemetry__/releases.telemetry'
import {useReleasesUpsell} from '../../../../contexts/upsell/useReleasesUpsell'
import {useCreateReleaseAvailability} from '../../../../hooks/useCreateReleaseAvailability'
import {useWorkspaceReleaseLimitGuard} from '../../../../hooks/useWorkspaceReleaseLimit'
import {releasesLocaleNamespace} from '../../../../i18n'
import {isReleaseLimitError} from '../../../../store/isReleaseLimitError'
import {useReleaseOperations} from '../../../../store/useReleaseOperations'
import {createReleaseId} from '../../../../util/createReleaseId'
import {getReleaseIdFromReleaseDocumentId} from '../../../../util/getReleaseIdFromReleaseDocumentId'
import {type DocumentInRelease} from '../../../detail/types'
import {useDocumentRevertStates} from './useDocumentRevertStates'
import {usePostPublishTransactions} from './usePostPublishTransactions'

const layout = stylex.create({
  paddingTop12: {paddingTop: 12},
  marginTop20: {marginTop: 20},
  boxLayout: {paddingLeft: 12, flexBasis: '0%', flexGrow: 1},
})

interface ReleasePublishAllButtonProps {
  release: ReleaseDocument
  documents: DocumentInRelease[]
  disabled?: boolean
}

type RevertReleaseStatus = 'idle' | 'confirm' | 'reverting'

function RevertStageSuccessLink({
  linkText,
  onLinkClick,
}: {
  children?: React.ReactNode
  linkText?: string
  onLinkClick?: () => void
}) {
  return (
    <Text
      as="div"
      hasCapsize
      type="supporting"
      weight="medium"
      style={{cursor: 'pointer', marginBottom: '0.5rem', display: 'flex'}}
      data-as="a"
      onClick={onLinkClick}
      data-testid="revert-stage-success-link"
    >
      {linkText}
    </Text>
  )
}

const ConfirmReleaseDialog = ({
  revertReleaseStatus,
  documents,
  setRevertReleaseStatus,
  release,
}: {
  revertReleaseStatus: RevertReleaseStatus
  documents: DocumentInRelease[]
  setRevertReleaseStatus: (status: RevertReleaseStatus) => void
  release: ReleaseDocument
}) => {
  const {t} = useTranslation(releasesLocaleNamespace)
  const {t: tCore} = useTranslation()
  const releaseDisplayTitle =
    release.metadata.title || tCore('release.placeholder-untitled-release')
  const hasPostPublishTransactions = usePostPublishTransactions(documents)
  const documentRevertStates = useDocumentRevertStates(documents)
  const isResolvingRevertStates = documentRevertStates === null
  const unresolvedCount = documentRevertStates?.unresolvedDocumentIds.length ?? 0
  // Two cards: a failed request can be retried, history pruned by retention cannot
  const requestFailedCount =
    documentRevertStates?.states.filter(
      (state) => state.type === 'unresolved' && state.reason === 'request-failed',
    ).length ?? 0
  const historyUnavailableCount = unresolvedCount - requestFailedCount
  const [stageNewRevertRelease, setStageNewRevertRelease] = useState(true)
  const toast = useStudioToast()
  const telemetry = useTelemetry()
  const {revertRelease} = useReleaseOperations()
  const router = useRouter()
  const blockAtWorkspaceReleaseLimit = useWorkspaceReleaseLimitGuard()

  const navigateToRevertRelease = useCallback(
    (revertReleaseId: string) => () => {
      telemetry.log(ReleaseDetailLinkClicked, {location: 'revert_release_toast'})
      router.navigate({releaseId: getReleaseIdFromReleaseDocumentId(revertReleaseId)})
    },
    [router, telemetry],
  )

  const handleRevertRelease = useCallback(async () => {
    if (blockAtWorkspaceReleaseLimit()) {
      setRevertReleaseStatus('idle')
      return
    }

    setRevertReleaseStatus('reverting')

    const revertReleaseId = createReleaseId()

    // The run().catch().finally() syntax instead of try/catch/finally is because of the React Compiler not fully supporting the syntax yet
    const run = async () => {
      // The confirm button is disabled in these states; this guards against a stale click.
      if (!documentRevertStates || documentRevertStates.unresolvedDocumentIds.length > 0) {
        throw new Error('Unable to determine the previous state of every document in the release')
      }

      await revertRelease(
        revertReleaseId,
        documentRevertStates.revertDocuments,
        {
          title: t('revert-release.title', {
            title: releaseDisplayTitle,
          }),
          description: t('revert-release.description', {
            title: releaseDisplayTitle,
          }),
          releaseType: 'asap',
        },
        stageNewRevertRelease ? 'staged' : 'immediate',
      )

      if (stageNewRevertRelease) {
        telemetry.log(RevertRelease, {revertType: 'staged'})
        toast.push({
          closable: true,
          status: 'success',
          title: (
            <Text as="div" hasCapsize type="supporting" color="secondary">
              <Translate
                components={{Link: RevertStageSuccessLink}}
                componentProps={{
                  linkText: t('toast.revert-stage.success-link'),
                  onLinkClick: navigateToRevertRelease(revertReleaseId),
                }}
                t={t}
                i18nKey="toast.revert-stage.success"
                values={{
                  title: releaseDisplayTitle,
                }}
              />
            </Text>
          ),
        })
      } else {
        telemetry.log(RevertRelease, {revertType: 'immediate'})

        toast.push({
          closable: true,
          status: 'success',
          title: (
            <Text as="div" hasCapsize type="supporting" color="secondary">
              <Translate
                t={t}
                i18nKey="toast.immediate-revert.success"
                values={{
                  title: releaseDisplayTitle,
                }}
              />
            </Text>
          ),
        })
      }
    }
    await run()
      .catch((revertError) => {
        if (isReleaseLimitError(revertError)) return

        toast.push({
          status: 'error',
          title: (
            <Text as="div" hasCapsize type="supporting" color="secondary">
              <Translate t={t} i18nKey="toast.revert.error" values={{error: revertError.message}} />
            </Text>
          ),
        })
        console.error(revertError)
      })
      .finally(() => {
        setRevertReleaseStatus('idle')
      })
  }, [
    blockAtWorkspaceReleaseLimit,
    setRevertReleaseStatus,
    documentRevertStates,
    revertRelease,
    t,
    releaseDisplayTitle,
    stageNewRevertRelease,
    telemetry,
    toast,
    navigateToRevertRelease,
  ])

  const description =
    documents.length > 1
      ? 'revert-dialog.confirm-revert-description_other'
      : 'revert-dialog.confirm-revert-description_one'

  return (
    <Dialog
      id="confirm-revert-dialog"
      header={t('revert-dialog.confirm-revert.title', {
        title: releaseDisplayTitle,
      })}
      onClose={() => setRevertReleaseStatus('idle')}
      footer={{
        confirmButton: {
          text: t(
            stageNewRevertRelease
              ? 'action.create-revert-release'
              : 'action.immediate-revert-release',
          ),
          tone: 'positive',
          onClick: handleRevertRelease,
          loading: revertReleaseStatus === 'reverting' || isResolvingRevertStates,
          disabled:
            revertReleaseStatus === 'reverting' || isResolvingRevertStates || unresolvedCount > 0,
        },
      }}
    >
      <Text as="div" hasCapsize type="supporting" color="secondary">
        {
          <Translate
            t={t}
            i18nKey={description}
            values={{
              releaseDocumentsLength: documents.length,
            }}
          />
        }
      </Text>
      {isResolvingRevertStates && (
        <div {...stylex.props(layout.paddingTop12)}>
          <Text
            as="div"
            hasCapsize
            type="supporting"
            color="secondary"
            data-testid="revert-resolving"
          >
            {t('revert-dialog.confirm-revert.resolving')}
          </Text>
        </div>
      )}
      {documentRevertStates && documentRevertStates.revertCount > 0 && (
        <div {...stylex.props(layout.paddingTop12)}>
          <Text
            as="div"
            hasCapsize
            type="supporting"
            color="secondary"
            data-testid="revert-summary-restore"
          >
            {t('revert-dialog.confirm-revert.summary-restore', {
              count: documentRevertStates.revertCount,
            })}
          </Text>
        </div>
      )}
      {documentRevertStates && documentRevertStates.unpublishCount > 0 && (
        <div {...stylex.props(layout.paddingTop12)}>
          <Text
            as="div"
            hasCapsize
            type="supporting"
            color="secondary"
            data-testid="revert-summary-unpublish"
          >
            {t('revert-dialog.confirm-revert.summary-unpublish', {
              count: documentRevertStates.unpublishCount,
            })}
          </Text>
        </div>
      )}
      {historyUnavailableCount > 0 && (
        <StudioCard
          padding={3}
          radius={2}
          shadow={1}
          tone="critical"
          data-testid="revert-history-unavailable-card"
          xstyle={layout.marginTop20}
        >
          <TextWithTone tone="critical" size={1} muted>
            {t('revert-dialog.confirm-revert.history-unavailable-card', {
              count: historyUnavailableCount,
            })}
          </TextWithTone>
        </StudioCard>
      )}
      {requestFailedCount > 0 && (
        <StudioCard
          padding={3}
          radius={2}
          shadow={1}
          tone="critical"
          data-testid="revert-unresolved-card"
          xstyle={layout.marginTop20}
        >
          <TextWithTone tone="critical" size={1} muted>
            {t('revert-dialog.confirm-revert.unresolved-card', {count: requestFailedCount})}
          </TextWithTone>
        </StudioCard>
      )}
      <VStack paddingBlockStart={5}>
        <CheckboxInput
          label={t('revert-dialog.confirm-revert.stage-revert-checkbox-label')}
          onChange={() => setStageNewRevertRelease((current) => !current)}
          value={!stageNewRevertRelease}
        />
      </VStack>
      {hasPostPublishTransactions && !stageNewRevertRelease && (
        <StudioCard padding={3} radius={2} shadow={1} tone="critical" xstyle={layout.marginTop20}>
          <TextWithTone tone="critical" size={1} muted>
            {t('revert-dialog.confirm-revert.warning-card')}
          </TextWithTone>
        </StudioCard>
      )}
    </Dialog>
  )
}

export const ReleaseRevertButton = ({
  release,
  documents,
  disabled,
}: ReleasePublishAllButtonProps) => {
  const {t} = useTranslation(releasesLocaleNamespace)
  const {guardWithReleaseLimitUpsell} = useReleasesUpsell()
  const [revertReleaseStatus, setRevertReleaseStatus] = useState<RevertReleaseStatus>('idle')
  const [isPendingGuardResponse, setIsPendingGuardResponse] = useState<boolean>(false)
  const createReleaseAvailability = useCreateReleaseAvailability()

  const handleMoveToConfirmStatus = useCallback(async () => {
    setIsPendingGuardResponse(true)
    await guardWithReleaseLimitUpsell(() => setRevertReleaseStatus('confirm'))
    setIsPendingGuardResponse(false)
  }, [guardWithReleaseLimitUpsell])

  return (
    <>
      <Button
        icon={RestoreIcon}
        onClick={handleMoveToConfirmStatus}
        text={t('action.revert')}
        tone="critical"
        tooltipProps={{
          disabled: createReleaseAvailability.tooltip === undefined,
          content: createReleaseAvailability.tooltip,
        }}
        /**
         * This is an immature assertion of permissions
         * The permissions needed to revert are:
         * Permissions to create a request (implemented)
         * @todo Permissions to create each schema type within the release (not implemented)
         */
        disabled={isPendingGuardResponse || createReleaseAvailability.disabled || disabled}
        data-testid="revert-button"
      />
      {revertReleaseStatus !== 'idle' && (
        <ConfirmReleaseDialog
          release={release}
          documents={documents}
          revertReleaseStatus={revertReleaseStatus}
          setRevertReleaseStatus={setRevertReleaseStatus}
        />
      )}
    </>
  )
}

import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {type EditableReleaseDocument} from '@sanity/client'
import {useTelemetry} from '@sanity/telemetry/react'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useState} from 'react'

import {Button} from '../../../../../ui-components/button/Button'
import {Dialog} from '../../../../../ui-components/dialog/Dialog'
import {StudioCard, useStudioToast} from '../../../../astryx'
import {LoadingBlock} from '../../../../components/loadingBlock/LoadingBlock'
import {TextWithTone} from '../../../../components/textWithTone/TextWithTone'
import {useSchema} from '../../../../hooks/useSchema'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {type TargetPerspective} from '../../../../perspective/types'
import {Preview} from '../../../../preview/components/Preview'
import {CreatedRelease} from '../../../__telemetry__/releases.telemetry'
import {useCreateReleaseMetadata} from '../../../hooks/useCreateReleaseMetadata'
import {useGuardWithReleaseLimitUpsell} from '../../../hooks/useGuardWithReleaseLimitUpsell'
import {useReleaseFormStorage} from '../../../hooks/useReleaseFormStorage'
import {useWorkspaceReleaseLimitGuard} from '../../../hooks/useWorkspaceReleaseLimit'
import {useReleaseCustomMetadataFields} from '../../../metadata/useReleaseCustomMetadataFields'
import {isReleaseLimitError} from '../../../store/isReleaseLimitError'
import {useReleaseOperations} from '../../../store/useReleaseOperations'
import {DEFAULT_RELEASE_TYPE} from '../../../util/const'
import {createReleaseId} from '../../../util/createReleaseId'
import {getIsReleaseInvalid} from '../../../util/getIsReleaseInvalid'
import {getIsScheduledDateInPast} from '../../../util/getIsScheduledDateInPast'
import {ReleaseForm} from '../../dialog/ReleaseForm'
import {ReleaseAvatar} from '../../ReleaseAvatar'

const layout = stylex.create({
  paddingInline8MarginBottom8: {paddingInline: 8, marginBottom: 8},
  paddingInline32PaddingBlock12: {paddingInline: 32, paddingBlock: 12},
  marginBottom12: {marginBottom: 12},
})

export function CopyToNewReleaseDialog(props: {
  onClose: () => void
  versionId: string
  documentType: string
  release: TargetPerspective
  title: string
  onCreateVersion: (releaseId: string) => void
}): React.JSX.Element {
  const {onClose, versionId, documentType, release: sourceRelease, title, onCreateVersion} = props
  const {t} = useTranslation()
  const toast = useStudioToast()
  const createReleaseMetadata = useCreateReleaseMetadata()
  const {releasePromise} = useGuardWithReleaseLimitUpsell()

  const schema = useSchema()
  const schemaType = schema.get(documentType)

  const [newReleaseId] = useState(createReleaseId)

  const [release, setRelease] = useState((): EditableReleaseDocument => {
    return {
      _id: newReleaseId,
      metadata: {
        title: '',
        description: '',
        releaseType: DEFAULT_RELEASE_TYPE,
      },
    } as const
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  /**
   * This state supports the scenario of:
   * release.intendedPublishAt is set to a valid future date; but at time of submit it is in the past
   * Without an update on this state, CopyToNewReleaseDialog would not rerender
   * and so date in past warning ui elements wouldn't show
   */
  const [, setRerenderDialog] = useState(0)
  const {enabled: metadataFieldsEnabled} = useReleaseCustomMetadataFields()
  const [metadataValid, setMetadataValid] = useState(!metadataFieldsEnabled)

  const telemetry = useTelemetry()
  const {createRelease} = useReleaseOperations()
  const {clearReleaseDataFromStorage} = useReleaseFormStorage()
  const blockAtWorkspaceReleaseLimit = useWorkspaceReleaseLimitGuard()

  const displayTitle = title || t('release.placeholder-untitled-release')

  const isScheduledDateInPast = getIsScheduledDateInPast(release)
  const invalid = getIsReleaseInvalid(release) || !metadataValid

  const handleOnChange = useCallback((releaseMetadata: EditableReleaseDocument) => {
    setRelease(releaseMetadata)
  }, [])

  const handleAddVersion = () => {
    onCreateVersion(newReleaseId)
  }

  const handleCreateRelease = async () => {
    // re-evaluate if date is in past
    // as dialog could have been left idle for a while
    if (getIsScheduledDateInPast(release)) {
      setRerenderDialog((cur) => cur + 1)
      return // do not submit if date is in past
    }
    if (!metadataValid) return

    if (blockAtWorkspaceReleaseLimit()) {
      onClose()
      clearReleaseDataFromStorage()
      return
    }

    setIsSubmitting(true)
    const inQuota = await releasePromise

    if (!inQuota) {
      setIsSubmitting(false)
      return
    }

    try {
      const releaseValue = createReleaseMetadata(release)

      await createRelease(releaseValue)

      handleAddVersion()
      telemetry.log(CreatedRelease, {origin: 'document-panel'})
    } catch (err) {
      if (isReleaseLimitError(err)) {
        onClose()
      } else {
        console.error(err)
        toast.push({
          closable: true,
          status: 'error',
          title: t('release.toast.create-release-error.title'),
          description: err.message,
        })
      }
    }
    setIsSubmitting(false)
    clearReleaseDataFromStorage()
  }

  const handleOnClose = () => {
    clearReleaseDataFromStorage()
    onClose()
  }

  return (
    <Dialog
      id={'create-release-dialog'}
      header={t('release.dialog.copy-to-release.title')}
      onClickOutside={onClose}
      onClose={handleOnClose}
      padding={false}
      width={1}
    >
      <div
        style={{borderBottom: '1px solid var(--card-border-color)'}}
        {...stylex.props(layout.paddingInline8MarginBottom8)}
      >
        <HStack align="center" justify="between" padding={5} paddingBlockStart={1}>
          {schemaType ? (
            <Preview value={{_id: versionId}} schemaType={schemaType} />
          ) : (
            <LoadingBlock />
          )}

          <HStack
            align="center"
            gap={2}
            padding={1}
            paddingInlineEnd={2}
            style={{
              borderRadius: 999,
              border: '1px solid var(--card-border-color)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            <ReleaseAvatar padding={1} release={sourceRelease} />
            <span title={displayTitle}>
              <Text as="div" hasCapsize type="supporting">
                {displayTitle}
              </Text>
            </span>
          </HStack>
        </HStack>
      </div>

      <div {...stylex.props(layout.paddingInline32PaddingBlock12)}>
        {isScheduledDateInPast && (
          <StudioCard
            padding={3}
            radius={2}
            shadow={1}
            tone="critical"
            xstyle={layout.marginBottom12}
          >
            <TextWithTone tone="critical" size={1}>
              {t('release.schedule-dialog.publish-date-in-past-warning')}
            </TextWithTone>
          </StudioCard>
        )}
        <ReleaseForm
          onChange={handleOnChange}
          onValidityChange={setMetadataValid}
          value={release}
        />

        <HStack align="center" justify="end" gap={3} paddingBlockStart={3}>
          <Button
            disabled={isSubmitting}
            text={t('common.dialog.cancel-button.text')}
            data-testid="cancel-button"
            onClick={onClose}
            mode="bleed"
          />
          <Button
            disabled={isSubmitting || isScheduledDateInPast || invalid}
            type="submit"
            onClick={handleCreateRelease}
            text={t('release.action.add-to-new-release')}
            loading={isSubmitting}
            tone="primary"
            data-testid="confirm-button"
          />
        </HStack>
      </div>
    </Dialog>
  )
}

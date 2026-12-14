import {HStack} from '@astryxdesign/core/HStack'
import {type EditableReleaseDocument} from '@sanity/client'
import {useTelemetry} from '@sanity/telemetry/react'
import * as stylex from '@stylexjs/stylex'
import {type FormEvent, useCallback, useState} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {Dialog} from '../../../../ui-components/dialog/Dialog'
import {StudioCard, useStudioToast} from '../../../astryx'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {useSetPerspective} from '../../../perspective/useSetPerspective'
import {
  CreatedRelease,
  type OriginInfo,
  ReleaseDescriptionSet,
} from '../../__telemetry__/releases.telemetry'
import {useCreateReleaseMetadata} from '../../hooks/useCreateReleaseMetadata'
import {useGuardWithReleaseLimitUpsell} from '../../hooks/useGuardWithReleaseLimitUpsell'
import {useReleaseFormStorage} from '../../hooks/useReleaseFormStorage'
import {useWorkspaceReleaseLimitGuard} from '../../hooks/useWorkspaceReleaseLimit'
import {useReleaseCustomMetadataFields} from '../../metadata/useReleaseCustomMetadataFields'
import {isReleaseLimitError} from '../../store/isReleaseLimitError'
import {useReleaseOperations} from '../../store/useReleaseOperations'
import {getIsReleaseInvalid} from '../../util/getIsReleaseInvalid'
import {getReleaseDescriptionTelemetry} from '../../util/getReleaseDescriptionTelemetry'
import {getReleaseIdFromReleaseDocumentId} from '../../util/getReleaseIdFromReleaseDocumentId'
import {getReleaseDefaults} from '../../util/util'
import {ReleaseForm} from './ReleaseForm'

const layout = stylex.create({
  paddingBottom20: {paddingBottom: 20},
})

interface CreateReleaseDialogProps {
  onCancel: () => void
  onSubmit: (createdReleaseId: string) => void
  origin?: OriginInfo['origin']
}

export function CreateReleaseDialog(props: CreateReleaseDialogProps): React.JSX.Element {
  const {onCancel, onSubmit, origin} = props
  const toast = useStudioToast()
  const {createRelease} = useReleaseOperations()
  const setPerspective = useSetPerspective()
  const {t} = useTranslation()
  const telemetry = useTelemetry()
  const createReleaseMetadata = useCreateReleaseMetadata()
  const {clearReleaseDataFromStorage} = useReleaseFormStorage()

  const {enabled: metadataFieldsEnabled} = useReleaseCustomMetadataFields()
  const [release, setRelease] = useState(getReleaseDefaults)
  const [isSubmitting, setIsSubmitting] = useState(false)
  // True when the form is not mounted, so create is not waiting on a check that will never run.
  const [metadataValid, setMetadataValid] = useState(!metadataFieldsEnabled)
  const invalid = getIsReleaseInvalid(release) || !metadataValid
  const handleValidityChange = useCallback((valid: boolean) => {
    setMetadataValid(valid)
  }, [])

  const {releasePromise} = useGuardWithReleaseLimitUpsell()
  const blockAtWorkspaceReleaseLimit = useWorkspaceReleaseLimitGuard()

  const handleOnSubmit = useCallback(
    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      if (!metadataValid) return

      if (blockAtWorkspaceReleaseLimit()) {
        onCancel()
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
        // Close the dialog after creating the release.
        onCancel()
        telemetry.log(CreatedRelease, {origin})
        if (release.metadata?.description) {
          telemetry.log(
            ReleaseDescriptionSet,
            getReleaseDescriptionTelemetry('create', release.metadata.description),
          )
        }

        // TODO: Remove this! temporary fix to give some time for the release to be created and the releases store state updated before closing the dialog.
        await new Promise((resolve) => setTimeout(resolve, 1000))
        // TODO: Remove the upper part

        setPerspective(getReleaseIdFromReleaseDocumentId(release._id))

        onSubmit(getReleaseIdFromReleaseDocumentId(release._id))
      } catch (err) {
        if (isReleaseLimitError(err)) {
          onCancel()
          clearReleaseDataFromStorage()
        } else {
          console.error(err)
          toast.push({
            closable: true,
            status: 'error',
            title: t('release.toast.create-release-error.title'),
          })
        }
      }
      setIsSubmitting(false)
      clearReleaseDataFromStorage()
    },
    [
      blockAtWorkspaceReleaseLimit,
      releasePromise,
      createReleaseMetadata,
      release,
      createRelease,
      telemetry,
      origin,
      setPerspective,
      onSubmit,
      onCancel,
      toast,
      t,
      clearReleaseDataFromStorage,
      metadataValid,
    ],
  )

  const handleOnChange = useCallback((releaseMetadata: EditableReleaseDocument) => {
    setRelease(releaseMetadata)
  }, [])

  const dialogTitle = t('release.dialog.create.title')
  const dialogConfirm = t('release.dialog.create.confirm')

  const handleOnClose = useCallback(() => {
    clearReleaseDataFromStorage()
    onCancel()
  }, [clearReleaseDataFromStorage, onCancel])

  return (
    <Dialog
      onClickOutside={onCancel}
      header={dialogTitle}
      id="create-release-dialog"
      onClose={handleOnClose}
      width={1}
      padding={false}
    >
      <StudioCard padding={4} borderTop>
        <form onSubmit={handleOnSubmit}>
          <div {...stylex.props(layout.paddingBottom20)}>
            <ReleaseForm
              onChange={handleOnChange}
              onValidityChange={handleValidityChange}
              value={release}
            />
          </div>
          <HStack justify="end" paddingBlockStart={8}>
            <Button
              size="large"
              disabled={isSubmitting || invalid}
              type="submit"
              text={dialogConfirm}
              loading={isSubmitting}
              data-testid="submit-release-button"
            />
          </HStack>
        </form>
      </StudioCard>
    </Dialog>
  )
}

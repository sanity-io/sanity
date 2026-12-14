import {Text} from '@astryxdesign/core/Text'
import {type ReleaseDocument} from '@sanity/client'
import {CloseCircleIcon} from '@sanity/icons/CloseCircle'
import {useTelemetry} from '@sanity/telemetry/react'
import {useCallback, useMemo, useState} from 'react'

import {Button} from '../../../../../ui-components/button/Button'
import {Dialog} from '../../../../../ui-components/dialog/Dialog'
import {useStudioToast} from '../../../../astryx'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {Translate} from '../../../../i18n/Translate'
import {UnscheduledRelease} from '../../../__telemetry__/releases.telemetry'
import {releasesLocaleNamespace} from '../../../i18n'
import {useReleaseOperations} from '../../../store/useReleaseOperations'
import {type DocumentInRelease} from '../../detail/types'

interface ReleaseScheduleButtonProps {
  release: ReleaseDocument
  documents: DocumentInRelease[]
  disabled?: boolean
}

export const ReleaseUnscheduleButton = ({
  release,
  disabled,
  documents,
}: ReleaseScheduleButtonProps) => {
  const toast = useStudioToast()
  const {unschedule} = useReleaseOperations()
  const {t} = useTranslation(releasesLocaleNamespace)
  const {t: tCore} = useTranslation()
  const telemetry = useTelemetry()
  const [status, setStatus] = useState<'idle' | 'confirm' | 'unscheduling'>('idle')

  const handleConfirmSchedule = useCallback(async () => {
    // The run().catch().finally() syntax instead of try/catch/finally is because of the React Compiler not fully supporting the syntax yet
    const run = async () => {
      setStatus('unscheduling')
      await unschedule(release._id)
      telemetry.log(UnscheduledRelease)
    }
    await run()
      .catch((schedulingError) => {
        toast.push({
          status: 'error',
          title: (
            <Text as="div" hasCapsize type="supporting" color="secondary">
              <Translate
                t={t}
                i18nKey="toast.unschedule.error"
                values={{
                  title: release.metadata.title || tCore('release.placeholder-untitled-release'),
                  error: schedulingError.message,
                }}
              />
            </Text>
          ),
        })
        console.error(schedulingError)
      })
      .finally(() => {
        setStatus('idle')
      })
  }, [unschedule, release._id, release.metadata.title, telemetry, toast, t, tCore])

  const confirmScheduleDialog = useMemo(() => {
    if (status === 'idle') return null

    return (
      <Dialog
        id="confirm-unschedule-dialog"
        header={t('unschedule-dialog.confirm-title')}
        onClose={() => status !== 'unscheduling' && setStatus('idle')}
        footer={{
          confirmButton: {
            text: t('action.unschedule'),
            tone: 'default',
            onClick: handleConfirmSchedule,
            loading: status === 'unscheduling',
            disabled: status === 'unscheduling',
          },
          cancelButton: {
            disabled: status === 'unscheduling',
          },
        }}
      >
        <Text as="div" hasCapsize type="supporting" color="secondary">
          {
            <Translate
              t={t}
              i18nKey="unschedule-dialog.confirm-description"
              values={{
                title: release.metadata.title || tCore('release.placeholder-untitled-release'),
                documentsLength: documents.length,
                count: documents.length,
              }}
            />
          }
        </Text>
      </Dialog>
    )
  }, [release.metadata.title, documents.length, handleConfirmSchedule, status, t, tCore])

  return (
    <>
      <Button
        icon={CloseCircleIcon}
        disabled={disabled || status === 'unscheduling'}
        text={t('action.unschedule')}
        onClick={() => setStatus('confirm')}
        loading={status === 'unscheduling'}
        data-testid="schedule-button"
      />
      {confirmScheduleDialog}
    </>
  )
}

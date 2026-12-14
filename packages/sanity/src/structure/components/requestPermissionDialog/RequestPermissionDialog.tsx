import {Text} from '@astryxdesign/core/Text'
import {TextInput} from '@astryxdesign/core/TextInput'
import {VStack} from '@astryxdesign/core/VStack'
import {useTelemetry} from '@sanity/telemetry/react'
import * as stylex from '@stylexjs/stylex'
import {useId, useMemo, useState} from 'react'
import {useSyncObservable} from 'react-rx'
import {catchError, map, type Observable, of, startWith} from 'rxjs'
import {type Role, useClient, useProjectId} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {StudioCard, useStudioToast} from '../../../core/astryx'
import {Dialog} from '../../../ui-components/dialog/Dialog'
import {structureLocaleNamespace} from '../../i18n'
import {AskToEditRequestSent} from './__telemetry__/RequestPermissionDialog.telemetry'
import {type AccessRequest} from './useRoleRequestsStatus'

const styles = stylex.create({
  dialogBody: {
    boxSizing: 'border-box',
  },
  warning: {
    color: 'var(--card-fg-color)',
  },
})

const MAX_NOTE_LENGTH = 150
// Requested until the project's roles say an editor role exists.
const ADMIN_ROLE = 'administrator' as const

/** @internal */
export interface RequestPermissionDialogProps {
  onClose?: () => void
  onRequestSubmitted?: () => void
}

/**
 * A dialog that enables the user to request permission to change their
 * member role from "Viewer" to "Editor" or "Admin" depending on the
 * project's available roles.
 *
 * @internal
 */
export function RequestPermissionDialog({
  onClose,
  onRequestSubmitted,
}: RequestPermissionDialogProps) {
  const {t} = useTranslation(structureLocaleNamespace)
  const telemtry = useTelemetry()
  const dialogId = `request-permissions-${useId()}`
  const projectId = useProjectId()
  const client = useClient({apiVersion: '2024-09-26'})
  const toast = useStudioToast()

  const [isSubmitting, setIsSubmitting] = useState(false)

  const [note, setNote] = useState('')

  const [msgError, setMsgError] = useState<string | undefined>()
  const [hasTooManyRequests, setHasTooManyRequests] = useState<boolean>(false)
  const [hasBeenDenied, setHasBeenDenied] = useState<boolean>(false)

  const requestedRole$: Observable<'administrator' | 'editor'> = useMemo(() => {
    const adminRole = ADMIN_ROLE
    if (!projectId || !client) return of(adminRole)
    return client.observable
      .request<(Role & {appliesToUsers?: boolean})[]>({url: `/projects/${projectId}/roles`})
      .pipe(
        map((roles) => {
          const hasEditor = roles
            .filter((role) => role?.appliesToUsers)
            .find((role) => role.name === 'editor')
          return hasEditor ? 'editor' : adminRole
        }),
        startWith(adminRole),
        catchError(() => of(adminRole)),
      )
  }, [projectId, client])

  // Kept synchronous: `onSubmit` reads this value into the request body, so a
  // deferred snapshot could submit the stale startWith('administrator') role
  // after the observable has already resolved to 'editor'.
  const requestedRole = useSyncObservable(requestedRole$, ADMIN_ROLE)

  const onSubmit = () => {
    setIsSubmitting(true)
    client
      .request<AccessRequest | null>({
        url: `/access/project/${projectId}/requests`,
        method: 'post',
        body: {note, requestUrl: window?.location.href, requestedRole, type: 'role'},
      })
      .then((request) => {
        if (request) {
          if (onRequestSubmitted) onRequestSubmitted()
          telemtry.log(AskToEditRequestSent)
          toast.push({title: 'Edit access requested'})
        }
      })
      .catch((err) => {
        const statusCode = err?.response?.statusCode
        const errMessage = err?.response?.body?.message
        if (statusCode === 429) {
          // User is over their cross-project request limit
          setHasTooManyRequests(true)
          setMsgError(errMessage)
        }
        if (statusCode === 409) {
          // If we get a 409, user has been denied on this project or has a valid pending request
          // valid pending request should be handled by GET request above
          setHasBeenDenied(true)
          setMsgError(errMessage)
        } else {
          toast.push({
            title: 'There was a problem submitting your request.',
            status: 'error',
          })
        }
      })
      .finally(() => {
        setIsSubmitting(false)
      })
  }

  return (
    <Dialog
      position="fixed"
      zOffset={zOffset.fullscreen}
      width={1}
      id={dialogId}
      header={t('request-permission-dialog.header.text')}
      footer={{
        cancelButton: {
          onClick: onClose,
          text: t('confirm-dialog.cancel-button.fallback-text'),
        },
        confirmButton: {
          onClick: onSubmit,
          loading: isSubmitting,
          disabled: hasTooManyRequests || hasBeenDenied,
          text: t('request-permission-dialog.confirm-button.text'),
          tone: 'primary',
          type: 'submit',
        },
      }}
      onClose={onClose}
      onClickOutside={onClose}
    >
      <div {...stylex.props(styles.dialogBody)}>
        <VStack gap={5}>
          <Text as="div" hasCapsize type="body">
            {t('request-permission-dialog.description.text')}
          </Text>
          {hasTooManyRequests || hasBeenDenied ? (
            <StudioCard tone={'caution'} padding={3} radius={2} shadow={1}>
              <Text as="div" color="inherit" hasCapsize type="supporting" xstyle={styles.warning}>
                {hasTooManyRequests && (
                  <>{msgError ?? t('request-permission-dialog.warning.limit-reached.text')}</>
                )}
                {hasBeenDenied && (
                  <>{msgError ?? t('request-permission-dialog.warning.denied.text')}</>
                )}
              </Text>
            </StudioCard>
          ) : (
            <VStack gap={3}>
              <TextInput
                isDisabled={isSubmitting}
                isLabelHidden
                label={t('request-permission-dialog.note-input.placeholder.text')}
                onChange={(value) => {
                  setNote(value.slice(0, MAX_NOTE_LENGTH))
                }}
                onEnter={onSubmit}
                placeholder={t('request-permission-dialog.note-input.placeholder.text')}
                value={note}
              />

              <Text
                as="div"
                color="secondary"
                hasCapsize
                justify="end"
                type="supporting"
              >{`${note.length}/${MAX_NOTE_LENGTH}`}</Text>
            </VStack>
          )}
        </VStack>
      </div>
    </Dialog>
  )
}

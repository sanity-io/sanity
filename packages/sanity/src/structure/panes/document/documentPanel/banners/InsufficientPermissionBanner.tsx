import {ReadOnlyIcon} from '@sanity/icons/ReadOnly'
import {useTelemetry} from '@sanity/telemetry/react'
import {useMemo, useState} from 'react'
import {useCurrentUser, useListFormat, useWorkspace} from 'sanity'
import {Translate, useTranslation} from 'sanity/i18n'
import {Text} from 'ui5'

import {BannerAction} from '../../../../../document-editor/banners/Banner'
import {type DocumentBannerDescription} from '../../../../../document-editor/banners/types'
import {AskToEditDialogOpened} from '../../../../components/requestPermissionDialog/__telemetry__/RequestPermissionDialog.telemetry'
import {RequestPermissionDialog} from '../../../../components/requestPermissionDialog/RequestPermissionDialog'
import {useRoleRequestsStatus} from '../../../../components/requestPermissionDialog/useRoleRequestsStatus'
import {structureLocaleNamespace} from '../../../../i18n'
import {useDocumentPane} from '../../useDocumentPane'
import {useFormBannersAllowed} from './bannerConditions'

type RequiredPermission = 'update' | 'create'

function Roles({roleList}: {children?: React.ReactNode; roleList?: React.ReactNode}) {
  return roleList
}

/** The current user may not edit the document (or create it, when it does not exist yet). */
export function useInsufficientPermissionBanner(): DocumentBannerDescription | null {
  const {permissions, value} = useDocumentPane()
  const allowed = useFormBannersAllowed()

  if (!allowed || permissions?.granted) return null

  return {
    icon: ReadOnlyIcon,
    testId: 'permission-check-banner',
    content: <MissingPermissionText requiredPermission={value._createdAt ? 'update' : 'create'} />,
    action: <AskToEditAction />,
  }
}

function MissingPermissionText({requiredPermission}: {requiredPermission: RequiredPermission}) {
  const currentUser = useCurrentUser()
  const listFormat = useListFormat({style: 'short'})
  const {t} = useTranslation(structureLocaleNamespace)

  const currentUserRoles = currentUser?.roles || []
  const roleTitles = currentUserRoles.map((role) => role.title)
  const roles = listFormat
    .formatToParts(roleTitles)
    .map((part) =>
      part.type === 'element' ? <code key={part.value}>{part.value}</code> : part.value,
    )

  return (
    <Text size={1} weight="medium" as="div" trim={true}>
      <Translate
        t={t}
        i18nKey="banners.permission-check-banner.missing-permission"
        components={{Roles}}
        componentProps={{roleList: roles}}
        values={{count: roles.length, roles: roleTitles}}
        context={requiredPermission}
      />
    </Text>
  )
}

/** Lets a viewer ask for a role that can edit, when the workspace has Ask to edit on. */
function AskToEditAction() {
  const currentUser = useCurrentUser()
  const workspace = useWorkspace()
  const {documentId, schemaType} = useDocumentPane()
  const {t} = useTranslation(structureLocaleNamespace)
  const telemetry = useTelemetry()

  const askToEditEnabled = workspace.document.askToEdit.enabled({
    documentId,
    documentType: schemaType.name,
  })

  const {
    data: roleRequestStatus,
    loading: requestStatusLoading,
    error: requestStatusError,
  } = useRoleRequestsStatus()
  const [requestSent, setRequestSent] = useState(false)
  const requestPending = useMemo(
    () => roleRequestStatus === 'pending' || roleRequestStatus === 'declined' || requestSent,
    [roleRequestStatus, requestSent],
  )
  const currentUserRoles = currentUser?.roles || []
  const isOnlyViewer = currentUserRoles.length === 1 && currentUserRoles[0].name === 'viewer'
  const [showRequestPermissionDialog, setShowRequestPermissionDialog] = useState(false)

  const showAskToEditAction = Boolean(
    askToEditEnabled &&
    isOnlyViewer &&
    roleRequestStatus &&
    !requestStatusError &&
    !requestStatusLoading,
  )

  return (
    <>
      {showAskToEditAction && (
        <BannerAction
          onClick={
            requestPending
              ? undefined
              : () => {
                  setShowRequestPermissionDialog(true)
                  telemetry.log(AskToEditDialogOpened)
                }
          }
          text={
            requestPending
              ? t('banners.permission-check-banner.request-permission-button.sent')
              : t('banners.permission-check-banner.request-permission-button.text')
          }
          tone={requestPending ? 'default' : 'primary'}
          disabled={requestPending}
          mode={requestPending ? 'bleed' : undefined}
        />
      )}
      {showRequestPermissionDialog && (
        <RequestPermissionDialog
          onClose={() => setShowRequestPermissionDialog(false)}
          onRequestSubmitted={() => {
            setRequestSent(true)
            setShowRequestPermissionDialog(false)
          }}
        />
      )}
    </>
  )
}

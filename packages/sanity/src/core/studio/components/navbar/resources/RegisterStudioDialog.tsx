import {useId} from 'react'
import {Link, Text, VStack} from 'ui5'

import {Dialog} from '../../../../../ui-components/dialog/Dialog'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {
  DeployStudioCommand,
  STUDIO_REGISTRATION_DOCS_URL,
} from '../../../registerStudio/DeployStudioCommand'
import {getStudioBasePath} from '../../../registerStudio/getStudioBasePath'
import {useWorkspaces} from '../../../workspaces/useWorkspaces'

interface RegisterStudioDialogProps {
  onClose: () => void
}

export function RegisterStudioDialog({onClose}: RegisterStudioDialogProps) {
  const {t} = useTranslation()
  const dialogId = useId()
  const workspaces = useWorkspaces()
  const studioUrl = `${window.location.origin}${getStudioBasePath(workspaces)}`

  return (
    <Dialog
      header={t('help-resources.register-studio-dialog.title')}
      id={dialogId}
      onClickOutside={onClose}
      onClose={onClose}
      width={1}
    >
      <VStack gap={4}>
        <Text size={1} muted as="div">
          {t('help-resources.register-studio-dialog.description')}
        </Text>
        <DeployStudioCommand studioUrl={studioUrl} />
        <Text size={1} as="div" trim={true}>
          <Link href={STUDIO_REGISTRATION_DOCS_URL} openInNewTab>
            {t('help-resources.register-studio-dialog.learn-more')} &rarr;
          </Link>
        </Text>
      </VStack>
    </Dialog>
  )
}

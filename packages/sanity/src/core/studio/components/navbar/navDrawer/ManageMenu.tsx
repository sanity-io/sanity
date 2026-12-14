import {AddUserIcon} from '@sanity/icons/AddUser'
import {CogIcon} from '@sanity/icons/Cog'

import {Button} from '../../../../../ui-components/button/Button'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useEnvAwareSanityWebsiteUrl} from '../../../hooks/useEnvAwareSanityWebsiteUrl'
import {useWorkspace} from '../../../workspace'
import {FreeTrial} from '../free-trial/FreeTrial'
import {useCanInviteProjectMembers} from '../useCanInviteMembers'
import {DrawerList, DrawerListItem, DrawerSection} from './DrawerSection'

export function ManageMenu() {
  const {projectId} = useWorkspace()

  const {t} = useTranslation()
  const envAwareWebsiteUrl = useEnvAwareSanityWebsiteUrl()
  const canInviteMembers = useCanInviteProjectMembers()

  return (
    <DrawerSection>
      <DrawerList>
        <DrawerListItem>
          <FreeTrial type="sidebar" />
        </DrawerListItem>

        <DrawerListItem>
          <Button
            aria-label={t('user-menu.action.manage-project-aria-label')}
            as="a"
            href={`${envAwareWebsiteUrl}/manage/project/${projectId}`}
            icon={CogIcon}
            justify="flex-start"
            mode="bleed"
            size="large"
            target="_blank"
            text={t('user-menu.action.manage-project')}
          />
        </DrawerListItem>

        {canInviteMembers && (
          <DrawerListItem>
            <Button
              aria-label={t('user-menu.action.invite-members-aria-label')}
              as="a"
              href={`${envAwareWebsiteUrl}/manage/project/${projectId}/members?invite=true`}
              icon={AddUserIcon}
              justify="flex-start"
              mode="bleed"
              size="large"
              target="_blank"
              text={t('user-menu.action.invite-members')}
            />
          </DrawerListItem>
        )}
      </DrawerList>
    </DrawerSection>
  )
}

import {AddUserIcon} from '@sanity/icons/AddUser'
import {CogIcon} from '@sanity/icons/Cog'
import {Text, Flex} from '@sanity/ui'
import {Suspense, use} from 'react'
import {type ObservablePromise} from 'react-rx'

import {Button} from '../../../../../ui-components/button/Button'
import {TextSkeleton} from '../../../../../ui-components/skeleton/TextSkeleton'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useActiveWorkspace} from '../../../activeWorkspaceMatcher/useActiveWorkspace'
import {useEnvAwareSanityWebsiteUrl} from '../../../hooks/useEnvAwareSanityWebsiteUrl'
import {useWorkspace} from '../../../workspace'
import {useCanInviteProjectMembers} from '../useCanInviteMembers'
import {projectNameSkeleton} from './ManageMenu.css'
import {WorkspacePreviewIcon} from './WorkspacePreview'

function ProjectName({promise}: {promise: ObservablePromise<string | null>}) {
  const name = use(promise)
  return name ? (
    <Text size={0} as="div" trim={true}>
      {name}
    </Text>
  ) : null
}

export function ManageMenu({
  multipleWorkspaces,
  projectNamePromise,
}: {
  multipleWorkspaces: boolean
  projectNamePromise: ObservablePromise<string | null>
}) {
  const {projectId} = useWorkspace()
  const {activeWorkspace} = useActiveWorkspace()
  const envAwareWebsiteUrl = useEnvAwareSanityWebsiteUrl()

  const canInviteMembers = useCanInviteProjectMembers()

  const {t} = useTranslation()

  return (
    <Flex
      paddingX={4}
      paddingTop={4}
      paddingBottom={multipleWorkspaces ? 3 : 4}
      flexDirection="column"
    >
      <Flex alignItems="center">
        <WorkspacePreviewIcon icon={activeWorkspace.icon} size="large" />
        <Flex marginLeft={2} gap={2} flexDirection="column">
          <Suspense fallback={<TextSkeleton className={projectNameSkeleton} size={0} animated />}>
            <ProjectName promise={projectNamePromise} />
          </Suspense>
          <Text size={2} weight="medium" as="div" trim={true}>
            {activeWorkspace.title}
          </Text>
        </Flex>
      </Flex>

      <Flex justifyContent="flex-start" gap={3} paddingTop={4}>
        <Button
          mode="bleed"
          as="a"
          href={`${envAwareWebsiteUrl}/manage/project/${projectId}`}
          target="_blank"
          icon={CogIcon}
          text={t('user-menu.action.manage-project-aria-label')}
        />
        {canInviteMembers && (
          <Button
            mode="bleed"
            as="a"
            href={`${envAwareWebsiteUrl}/manage/project/${projectId}/members?invite=true`}
            target="_blank"
            icon={AddUserIcon}
            text={t('user-menu.action.invite-members')}
          />
        )}
      </Flex>
    </Flex>
  )
}

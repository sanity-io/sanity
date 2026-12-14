import {HStack} from '@astryxdesign/core/HStack'
import {Skeleton} from '@astryxdesign/core/Skeleton'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {AddUserIcon} from '@sanity/icons/AddUser'
import {CogIcon} from '@sanity/icons/Cog'
import * as stylex from '@stylexjs/stylex'
import {Suspense, use} from 'react'
import {type ObservablePromise} from 'react-rx'

import {Button} from '../../../../../ui-components/button/Button'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useActiveWorkspace} from '../../../activeWorkspaceMatcher/useActiveWorkspace'
import {useEnvAwareSanityWebsiteUrl} from '../../../hooks/useEnvAwareSanityWebsiteUrl'
import {useWorkspace} from '../../../workspace'
import {layoutStyles} from '../layoutStyles'
import {useCanInviteProjectMembers} from '../useCanInviteMembers'
import {WorkspacePreviewIcon} from './WorkspacePreview'

const styles = stylex.create({
  texts: {
    marginInlineStart: primitives['--sanity-space-2'],
  },
})

function ProjectName({promise}: {promise: ObservablePromise<string | null>}) {
  const name = use(promise)
  return name ? (
    <Text as="div" hasCapsize size="xsm">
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
    <VStack
      paddingBlockEnd={multipleWorkspaces ? 3 : 5}
      paddingBlockStart={5}
      paddingInline={5}
      xstyle={layoutStyles.shrinkable}
    >
      <HStack align="center" xstyle={layoutStyles.shrinkable}>
        <WorkspacePreviewIcon icon={activeWorkspace.icon} size="large" />
        <VStack gap={2} xstyle={[layoutStyles.shrinkable, styles.texts]}>
          <Suspense
            fallback={
              <Skeleton data-testid="project-name-skeleton" height="0.6875rem" width="8ch" />
            }
          >
            <ProjectName promise={projectNamePromise} />
          </Suspense>
          <Text as="div" hasCapsize type="label">
            {activeWorkspace.title}
          </Text>
        </VStack>
      </HStack>

      <HStack gap={3} justify="start" paddingBlockStart={5} xstyle={layoutStyles.shrinkable}>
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
      </HStack>
    </VStack>
  )
}

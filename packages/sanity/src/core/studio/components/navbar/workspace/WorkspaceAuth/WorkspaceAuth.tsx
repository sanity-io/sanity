import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {AddIcon} from '@sanity/icons/Add'
import {ArrowLeftIcon} from '@sanity/icons/ArrowLeft'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useState} from 'react'

import {Button} from '../../../../../../ui-components/button/Button'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'
import {useActiveWorkspace} from '../../../../activeWorkspaceMatcher/useActiveWorkspace'
import {useVisibleWorkspaces} from '../../../../workspaces/useVisibleWorkspaces'
import {layoutStyles} from '../../layoutStyles'
import {WORKSPACES_DOCS_URL} from '../constants'
import {WorkspacePreview} from '../WorkspacePreview'
import {Layout} from './Layout'
import {WorkspaceAuthCard} from './WorkspaceAuthCard'

const styles = stylex.create({
  // A container of the theme's size: centered, never wider than its size, never narrower than the
  // smallest one
  container: {
    marginInline: 'auto',
    minHeight: 0,
    minWidth: primitives['--sanity-container-0'],
    width: 'auto',
  },
  container0: {
    maxWidth: primitives['--sanity-container-0'],
  },
  container1: {
    maxWidth: primitives['--sanity-container-1'],
  },
  workspaceHeader: {
    padding: primitives['--sanity-space-3'],
  },
})

export function WorkspaceAuth() {
  const {visibleWorkspaces} = useVisibleWorkspaces()
  const {activeWorkspace, setActiveWorkspace} = useActiveWorkspace()
  // The workspace we show the login for is always the active one, so its URL
  // (basePath) and the rendered login stay in sync. `showChooser` is the only
  // local UI state: whether the user is looking at the workspace picker instead
  // of the active workspace's login form.
  const [showChooser, setShowChooser] = useState(false)
  const {t} = useTranslation()

  const canChooseAnotherWorkspace = visibleWorkspaces.length > 1
  const selectedWorkspace = activeWorkspace
  const LoginComponent = selectedWorkspace?.auth?.LoginComponent

  const handleBack = useCallback(() => setShowChooser(true), [])

  const handleCardSelect = useCallback(
    (workspaceName: string) => {
      // Switch the active workspace so the URL reflects the chosen workspace. Whatever its login
      // status, the destination's auth boundary handles login if needed: for a logged-out
      // workspace it keeps us on this screen, now scoped to (and showing the login for) the new
      // workspace at its own basePath, instead of leaving the URL pointing at the previous one.
      if (workspaceName !== activeWorkspace.name) {
        setActiveWorkspace(workspaceName)
      }
      setShowChooser(false)
    },
    [activeWorkspace.name, setActiveWorkspace],
  )

  if (LoginComponent && selectedWorkspace && !showChooser) {
    return (
      <VStack xstyle={[styles.container, styles.container0]}>
        <VStack gap={2} xstyle={layoutStyles.shrinkable}>
          {canChooseAnotherWorkspace && (
            <HStack xstyle={layoutStyles.shrinkable}>
              <Button
                icon={ArrowLeftIcon}
                mode="bleed"
                onClick={handleBack}
                text={t('workspaces.action.choose-another-workspace')}
              />
            </HStack>
          )}

          <Layout
            header={
              <div {...stylex.props(styles.workspaceHeader)}>
                <WorkspacePreview
                  icon={selectedWorkspace.icon}
                  title={selectedWorkspace.title}
                  subtitle={selectedWorkspace?.subtitle}
                />
              </div>
            }
          >
            <VStack
              paddingBlockEnd={3}
              paddingBlockStart={5}
              paddingInline={2}
              xstyle={layoutStyles.shrinkable}
            >
              <LoginComponent
                key={selectedWorkspace.name}
                projectId={selectedWorkspace.projectId}
                redirectPath={
                  window.location.pathname.startsWith(selectedWorkspace.basePath)
                    ? // NOTE: the fragment cannot be preserved because it's used
                      // to transfer an sid to a token
                      `${window.location.pathname}${window.location.search}`
                    : selectedWorkspace.basePath
                }
                // Only offer switching when there's somewhere else to switch to.
                // Lets the login UI (e.g. the no-providers warning) route back to
                // the workspace chooser without a full reload.
                onChooseAnotherWorkspace={canChooseAnotherWorkspace ? handleBack : undefined}
              />
            </VStack>
          </Layout>
        </VStack>
      </VStack>
    )
  }

  return (
    <VStack xstyle={[styles.container, styles.container1]}>
      <Layout
        header={t('workspaces.choose-your-workspace-label')}
        footer={
          <VStack padding={1} xstyle={layoutStyles.shrinkable}>
            <Button
              as="a"
              href={WORKSPACES_DOCS_URL}
              icon={AddIcon}
              mode="bleed"
              rel="noopener noreferrer"
              size="large"
              target="__blank"
              text={t('workspaces.action.add-workspace')}
            />
          </VStack>
        }
      >
        <VStack gap={1} paddingBlock={2} paddingInline={1} xstyle={layoutStyles.shrinkable}>
          {visibleWorkspaces.map((workspace) => (
            <WorkspaceAuthCard
              key={workspace.name}
              workspace={workspace}
              onSelect={() => handleCardSelect(workspace.name)}
            />
          ))}
        </VStack>
      </Layout>
    </VStack>
  )
}

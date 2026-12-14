/* eslint-disable i18next/no-literal-string,@sanity/i18n/no-attribute-string-literals */
import {Heading} from '@astryxdesign/core/Heading'
import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ArrowLeftIcon} from '@sanity/icons/ArrowLeft'
import {LaunchIcon} from '@sanity/icons/Launch'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode, useCallback, useMemo, useState} from 'react'

import {Button} from '../../../ui-components/button/Button'
import {StudioCard} from '../../astryx'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {useActiveWorkspace} from '../activeWorkspaceMatcher/useActiveWorkspace'
import {Layout} from '../components/navbar/workspace/WorkspaceAuth/Layout'
import {WorkspaceAuthCard} from '../components/navbar/workspace/WorkspaceAuth/WorkspaceAuthCard'
import {type ConfigErrorClassification} from '../requestErrors/classify'
import {useVisibleWorkspaces} from './useVisibleWorkspaces'

const styles = stylex.create({
  screen: {height: '100%'},
  centered: {
    boxSizing: 'border-box',
    minHeight: '100vh',
    padding: primitives['--sanity-space-4'],
  },
  chooserContainer: {maxWidth: primitives['--sanity-container-1'], width: '100%'},
  content: {
    maxWidth: 520,
    paddingBottom: primitives['--sanity-space-5'],
    width: '100%',
  },
  helpLink: {
    alignItems: 'center',
    color: 'var(--card-link-fg-color)',
    display: 'inline-flex',
    gap: '0.25em',
    textDecoration: 'none',
  },
  // Inline monospace for config-key names mentioned in prose (e.g. `projectId`)
  inlineCode: {
    backgroundColor: 'var(--card-code-bg-color)',
    borderRadius: 3,
    color: 'var(--card-code-fg-color)',
    fontFamily: `var(--card-code-family, ${primitives['--sanity-font-family-mono']})`,
    fontSize: '0.9em',
    paddingBlock: '0.1em',
    paddingInline: '0.35em',
  },
})

function InlineCode({children}: {children: ReactNode}) {
  return <code {...stylex.props(styles.inlineCode)}>{children}</code>
}

/** @internal */
export interface ConfigErrorScreenProps {
  error: ConfigErrorClassification
  /**
   * The failing workspace's projectId / dataset, read from its client
   * config (not parsed from the error). Used to name the missing resource
   * and deep-link into Manage.
   */
  projectId?: string
  dataset?: string
  isStaging: boolean
}

/**
 * Full-screen takeover for workspace configuration errors — the project
 * or dataset the studio points at doesn't exist. Unlike the request-error
 * dialog, there's no "Try again": the only path forward is fixing the
 * config (or creating the missing resource in Manage), so the screen links
 * straight to the relevant Manage page.
 *
 * @internal
 */
export function ConfigErrorScreen(props: ConfigErrorScreenProps): React.ReactElement {
  const {error, projectId, dataset, isStaging} = props
  const manageBaseUrl = isStaging ? 'https://sanity.work' : 'https://sanity.io'

  const {visibleWorkspaces} = useVisibleWorkspaces()
  const {activeWorkspace, setActiveWorkspace} = useActiveWorkspace()

  // Whether the user is looking at the workspace picker instead of the
  // error. Only offered when there's somewhere else to go.
  const canChooseAnotherWorkspace = visibleWorkspaces.length > 1
  const [showChooser, setShowChooser] = useState(false)

  const handleChoose = useCallback(() => setShowChooser(true), [])

  const handleSelectWorkspace = useCallback(
    (workspaceName: string) => {
      // Switching is a router navigation (no reload). If the chosen
      // workspace is itself misconfigured, its boot re-runs and lands back
      // on this screen scoped to it — but the user picked it explicitly,
      // rather than us guessing and risking a stuck loop.
      if (workspaceName !== activeWorkspace.name) setActiveWorkspace(workspaceName)
      setShowChooser(false)
    },
    [activeWorkspace.name, setActiveWorkspace],
  )

  if (showChooser) {
    return (
      <WorkspaceChooserScreen
        onBack={() => setShowChooser(false)}
        onSelect={handleSelectWorkspace}
      />
    )
  }

  const onChooseAnotherWorkspace = canChooseAnotherWorkspace ? handleChoose : undefined

  if (error.type === 'projectNotFound') {
    return (
      <ProjectNotFoundScreen
        projectId={projectId}
        manageBaseUrl={manageBaseUrl}
        onChooseAnotherWorkspace={onChooseAnotherWorkspace}
      />
    )
  }
  return (
    <DatasetNotFoundScreen
      projectId={projectId}
      dataset={dataset}
      manageBaseUrl={manageBaseUrl}
      onChooseAnotherWorkspace={onChooseAnotherWorkspace}
    />
  )
}

/**
 * Workspace picker, reusing the same card list the auth screen
 * (`WorkspaceAuth`) shows: each card probes its own auth state. Selecting
 * one switches the active workspace; "Back" returns to the error.
 */
function WorkspaceChooserScreen(props: {
  onBack: () => void
  onSelect: (workspaceName: string) => void
}) {
  const {onBack, onSelect} = props
  const {visibleWorkspaces} = useVisibleWorkspaces()
  const {t} = useTranslation()

  return (
    <StudioCard
      data-testid="studio-error-screen"
      data-error="Config error workspace chooser"
      xstyle={styles.screen}
    >
      <HStack align="center" justify="center" xstyle={styles.centered}>
        <div {...stylex.props(styles.chooserContainer)}>
          <VStack gap={2}>
            <HStack>
              <Button icon={ArrowLeftIcon} mode="bleed" onClick={onBack} text="Back" />
            </HStack>
            <Layout header={t('workspaces.choose-your-workspace-label')}>
              <VStack gap={1} paddingInline={1} paddingBlock={2}>
                {visibleWorkspaces.map((workspace) => (
                  <WorkspaceAuthCard
                    key={workspace.name}
                    workspace={workspace}
                    onSelect={() => onSelect(workspace.name)}
                  />
                ))}
              </VStack>
            </Layout>
          </VStack>
        </div>
      </HStack>
    </StudioCard>
  )
}

/** "Choose another workspace" button shown above the error heading. */
function ChooseAnotherWorkspaceButton(props: {onChooseAnotherWorkspace?: () => void}) {
  const {t} = useTranslation()
  if (!props.onChooseAnotherWorkspace) return null
  return (
    <HStack>
      <Button
        icon={ArrowLeftIcon}
        mode="bleed"
        onClick={props.onChooseAnotherWorkspace}
        text={t('workspaces.action.choose-another-workspace')}
      />
    </HStack>
  )
}

function ConfigErrorLayout(props: {
  errorLabel: string
  heading: string
  message: React.ReactNode
  hint: React.ReactNode
  details: React.ReactNode
  action: React.ReactNode
  onChooseAnotherWorkspace?: () => void
}) {
  return (
    <StudioCard
      data-testid="studio-error-screen"
      data-error={props.errorLabel}
      xstyle={styles.screen}
    >
      <HStack align="center" justify="center" xstyle={styles.centered}>
        <div {...stylex.props(styles.content)}>
          <VStack gap={5}>
            <ChooseAnotherWorkspaceButton
              onChooseAnotherWorkspace={props.onChooseAnotherWorkspace}
            />
            <Heading level={1} hasCapsize>
              {props.heading}
            </Heading>
            <Text color="secondary" as="div" hasCapsize>
              {props.message}
            </Text>
            {props.details}
            <Text type="supporting" color="secondary" as="div" hasCapsize>
              {props.hint}
            </Text>
            <HStack paddingBlockStart={2}>{props.action}</HStack>
            <DocsLink />
          </VStack>
        </div>
      </HStack>
    </StudioCard>
  )
}

/** Labeled key/value rows for the configured project/dataset values. */
function ConfigDetails(props: {rows: Array<{label: string; value?: string}>}) {
  const rows = props.rows.filter((row): row is {label: string; value: string} => Boolean(row.value))
  if (rows.length === 0) return null
  return (
    <StudioCard border radius={2} padding={3} tone="transparent">
      <VStack gap={3}>
        {rows.map((row) => (
          <VStack key={row.label} gap={2}>
            <Text size="xsm" color="secondary" weight="medium" as="div" hasCapsize>
              {row.label}
            </Text>
            <Text type="supporting" as="div" hasCapsize>
              <InlineCode>{row.value}</InlineCode>
            </Text>
          </VStack>
        ))}
      </VStack>
    </StudioCard>
  )
}

function ProjectNotFoundScreen(props: {
  projectId?: string
  manageBaseUrl: string
  onChooseAnotherWorkspace?: () => void
}) {
  const {projectId, manageBaseUrl, onChooseAnotherWorkspace} = props

  return (
    <ConfigErrorLayout
      errorLabel="Project not found"
      heading="Project not found"
      onChooseAnotherWorkspace={onChooseAnotherWorkspace}
      message={
        projectId ? (
          <>
            No project with the ID <InlineCode>{projectId}</InlineCode> exists, or you don&apos;t
            have access to it.
          </>
        ) : (
          "The Studio is configured for a project that doesn't exist, or that you don't have access to."
        )
      }
      details={null}
      hint={
        <>
          Check that the <InlineCode>projectId</InlineCode> in your Studio config is correct. You
          can find your project IDs in Manage.
        </>
      }
      action={
        <Button
          as="a"
          href={`${manageBaseUrl}/manage`}
          iconRight={LaunchIcon}
          rel="noopener noreferrer"
          size="large"
          target="_blank"
          text="Open Manage"
        />
      }
    />
  )
}

function DatasetNotFoundScreen(props: {
  projectId?: string
  dataset?: string
  manageBaseUrl: string
  onChooseAnotherWorkspace?: () => void
}) {
  const {projectId, dataset, manageBaseUrl, onChooseAnotherWorkspace} = props

  const datasetsUrl = useMemo(
    () =>
      projectId
        ? `${manageBaseUrl}/manage/project/${projectId}/datasets`
        : `${manageBaseUrl}/manage`,
    [manageBaseUrl, projectId],
  )

  return (
    <ConfigErrorLayout
      errorLabel="Dataset not found"
      heading="Dataset not found"
      onChooseAnotherWorkspace={onChooseAnotherWorkspace}
      message="The Studio is configured for a dataset that doesn't exist, or that you don't have access to."
      details={
        <ConfigDetails
          rows={[
            {label: 'Project ID', value: projectId},
            {label: 'Dataset', value: dataset},
          ]}
        />
      }
      hint={
        <>
          Check that the <InlineCode>dataset</InlineCode> in your Studio config is correct, or
          create it in Manage.
        </>
      }
      action={
        <Button
          as="a"
          href={datasetsUrl}
          iconRight={LaunchIcon}
          rel="noopener noreferrer"
          size="large"
          target="_blank"
          text="Manage datasets"
        />
      }
    />
  )
}

function DocsLink() {
  return (
    <HStack justify="end" paddingBlockStart={2}>
      <Text type="supporting" as="div" hasCapsize>
        <a
          href="https://www.sanity.io/docs/configuration"
          rel="noopener noreferrer"
          target="_blank"
          {...stylex.props(styles.helpLink)}
        >
          Studio configuration docs &rarr;
        </a>
      </Text>
    </HStack>
  )
}

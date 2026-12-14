/* oxlint-disable i18next/no-literal-string, @sanity/i18n/no-attribute-string-literals -- Diagnostics uses fixed English terminology so support and users see the same technical labels. */
import {Spinner} from '@astryxdesign/core/Spinner'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {DownloadIcon} from '@sanity/icons/Download'
import * as stylex from '@stylexjs/stylex'
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  version as reactVersion,
} from 'react'

import {Button} from '../../../../../ui-components/button/Button'
import {Dialog} from '../../../../../ui-components/dialog/Dialog'
import {StudioCard, useStudioToast} from '../../../../astryx'
import {useClient} from '../../../../hooks/useClient'
import {SANITY_VERSION} from '../../../../version'
import {downloadSchema} from '../../../diagnostics/downloadSchema'
import {
  formatStudioDiagnostics,
  gatherStudioDiagnostics,
  type StudioDiagnostics,
  type StudioDiagnosticsOptions,
} from '../../../diagnostics/gatherStudioDiagnostics'
import {
  getSchemaDiagnostics,
  getUniqueTargetCount,
} from '../../../diagnostics/getStudioConfigurationDiagnostics'
import {studioRequestPerformance} from '../../../diagnostics/requestPerformance'
import {useCopyToClipboard} from '../../../hooks/useCopyToClipboard'
import {useWorkspace} from '../../../workspace'
import {useWorkspaces} from '../../../workspaces/useWorkspaces'
import {layoutStyles} from '../layoutStyles'
import {DiagnosticsReport} from './DiagnosticsReport'

const styles = stylex.create({
  body: {
    height: '100%',
  },
  loading: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  report: {
    flex: 1,
  },
})

interface DiagnosticsDialogProps {
  onClose: () => void
}

/** @internal */
export function DiagnosticsDialog({onClose}: DiagnosticsDialogProps) {
  const toast = useStudioToast()
  const dialogId = useId()
  const workspace = useWorkspace()
  const workspaces = useWorkspaces()
  const client = useClient({apiVersion: '2025-02-19'})
  const [diagnostics, setDiagnostics] = useState<StudioDiagnostics>()
  const [error, setError] = useState<string>()
  const [schemaWarningOpen, setSchemaWarningOpen] = useState(false)
  const initialDiagnosticsStartedRef = useRef(false)
  const requestIdRef = useRef(0)
  const [copiedText, copy] = useCopyToClipboard()

  const diagnosticsOptions = useMemo<StudioDiagnosticsOptions>(
    () => ({
      client,
      getRequestHistory: studioRequestPerformance.getSnapshot,
      schema: getSchemaDiagnostics(workspace.schema),
      studio: {
        basePath: workspace.basePath,
        dataset: workspace.dataset,
        projectId: workspace.projectId,
        reactVersion,
        uniqueTargetCount: getUniqueTargetCount(workspaces),
        version: SANITY_VERSION,
        workspaceCount: workspaces.length,
        workspaceName: workspace.name,
        workspaceTitle: workspace.title,
      },
      user: workspace.currentUser,
    }),
    [
      client,
      workspace.basePath,
      workspace.currentUser,
      workspace.dataset,
      workspace.name,
      workspace.projectId,
      workspace.schema,
      workspace.title,
      workspaces,
    ],
  )

  const startDiagnostics = useCallback(
    (requestId: number) => {
      gatherStudioDiagnostics(diagnosticsOptions).then(
        (result) => {
          if (requestId === requestIdRef.current) setDiagnostics(result)
        },
        (cause: unknown) => {
          if (requestId === requestIdRef.current) setError(formatError(cause))
        },
      )
    },
    [diagnosticsOptions],
  )

  useEffect(() => {
    if (initialDiagnosticsStartedRef.current) return
    initialDiagnosticsStartedRef.current = true

    const requestId = ++requestIdRef.current
    startDiagnostics(requestId)
  }, [startDiagnostics])

  const output = useMemo(
    () => (diagnostics ? formatStudioDiagnostics(diagnostics) : undefined),
    [diagnostics],
  )

  const handleCopy = useCallback(async () => {
    if (!output) return
    const copied = await copy(output)
    toast.push({
      status: copied ? 'success' : 'error',
      title: copied ? 'Diagnostics copied to clipboard' : 'Could not copy diagnostics',
    })
  }, [copy, output, toast])

  const handleRunAgain = useCallback(() => {
    const requestId = ++requestIdRef.current
    setDiagnostics(undefined)
    setError(undefined)

    startDiagnostics(requestId)
  }, [startDiagnostics])
  const isCopied = Boolean(output && copiedText === output)

  const handleOpenSchemaWarning = useCallback(() => setSchemaWarningOpen(true), [])
  const handleCloseSchemaWarning = useCallback(() => setSchemaWarningOpen(false), [])

  const handleDownloadSchema = useCallback(() => {
    try {
      downloadSchema(workspace)
    } catch (cause) {
      toast.push({
        description: formatError(cause),
        status: 'error',
        title: 'Could not download schema',
      })
    }
    setSchemaWarningOpen(false)
  }, [toast, workspace])

  return (
    <Dialog
      bodyHeight="70vh"
      footer={{
        cancelButton: {text: 'Close'},
        confirmButton: {
          disabled: !output,
          onClick: handleCopy,
          text: isCopied ? 'Copied' : 'Copy output',
          tone: 'primary',
        },
      }}
      header="Studio diagnostics"
      id={dialogId}
      onClickOutside={onClose}
      onClose={onClose}
      width={2}
    >
      <VStack gap={5} xstyle={[layoutStyles.shrinkable, styles.body]}>
        {!diagnostics && !error ? (
          <VStack
            align="center"
            gap={3}
            justify="center"
            xstyle={[layoutStyles.shrinkable, styles.loading]}
          >
            <Spinner />
            <Text as="div" hasCapsize type="supporting">
              Gathering diagnostics…
            </Text>
          </VStack>
        ) : null}

        {error ? (
          <StudioCard padding={4} radius={2} tone="critical">
            <VStack gap={5} xstyle={layoutStyles.shrinkable}>
              <Text as="div" color="inherit" hasCapsize type="supporting">
                Could not gather diagnostics: {error}
              </Text>
              <VStack align="start" xstyle={layoutStyles.shrinkable}>
                <Button mode="ghost" onClick={handleRunAgain} text="Run again" />
              </VStack>
            </VStack>
          </StudioCard>
        ) : null}

        {diagnostics ? (
          <StudioCard
            overflow="auto"
            padding={3}
            radius={2}
            tone="transparent"
            xstyle={styles.report}
          >
            <DiagnosticsReport
              diagnostics={diagnostics}
              onDownloadSchema={handleOpenSchemaWarning}
              onRunAgain={handleRunAgain}
            />
          </StudioCard>
        ) : null}
      </VStack>

      {schemaWarningOpen ? (
        <Dialog
          footer={{
            confirmButton: {
              icon: DownloadIcon,
              onClick: handleDownloadSchema,
              text: 'Download',
              tone: 'caution',
            },
          }}
          header="Download schema"
          id={`${dialogId}-schema`}
          onClickOutside={handleCloseSchemaWarning}
          onClose={handleCloseSchemaWarning}
          width={1}
        >
          <StudioCard padding={3} radius={2} tone="caution">
            <Text as="div" color="inherit" type="supporting">
              The schema may contain sensitive information, such as field names, descriptions and
              initial values. Only share it with Sanity support.
            </Text>
          </StudioCard>
        </Dialog>
      ) : null}
    </Dialog>
  )
}

function formatError(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

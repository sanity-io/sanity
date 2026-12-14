import {AddIcon} from '@sanity/icons/Add'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import {Suspense, useCallback, useId, useMemo, useState} from 'react'
import {
  Badge,
  Box,
  Button,
  Card,
  Flex,
  Grid,
  IconButton,
  Label,
  Stack,
  Text,
  type BadgeTone,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {useTranslation, type TFunction} from 'sanity/i18n'

import {useVisionTelemetry} from '../../../__telemetry__/useVisionTelemetry'
import {DelayedSpinner} from '../../../components/DelayedSpinner'
import {visionLocaleNamespace} from '../../../i18n'
import {useAiFeatures} from '../../aiFeatures'
import {type AiCreditsClient} from '../../util/aiCredits'
import {type GenerateMutationsClient} from '../../util/generateMutations'
import {
  addMutation,
  applyMutations,
  type ChangeOperation,
  createMutationTemplate,
  type DocumentChange,
  documentsInResult,
  type MutateClient,
  type MutationBody,
  type MutationFailure,
  type MutationOptions,
  type MutationPreview,
  type MutationTemplate,
  mutationRunKey,
  previewMutations,
  readMutationFailure,
  readMutations,
} from '../../util/mutations'
import {omitFields, parseFieldPaths} from '../../util/omitFields'
import {AgentActionsTooltip} from '../AgentActionsTooltip'
import * as styles from '../redesign.module.css'
import {AnimatedSparklesIcon} from '../request/AnimatedSparklesIcon'
import {SwitchField} from '../SwitchField'
import {VisionMenu, VisionMenuButton, VisionMenuItem} from '../VisionMenu'
import {GenerateMutationsBar} from './GenerateMutationsBar'
import {JsonEditor} from './JsonEditor'
import {CodeDiffLoader, DiffBoundary} from './LazyCodeDiff'

/** Changes shown with their diff open; the rest open on request */
const EXPANDED_CHANGES = 3

/** What a dry run or an apply sends, and the key a dry run must match for Apply to send it */
export interface MutationRun {
  /** The dataset, the mutations and the options */
  key: string
  mutations: MutationBody[]
  options: MutationOptions
}

/** The panel's state, kept by the response panel so it survives switching panels */
export interface MutatePanelState {
  text: string
  autoGenerateArrayKeys: boolean
  /** The latest dry run, with the key of what it ran */
  preview: {key: string; result: MutationPreview} | undefined
  pending: 'preview' | 'apply' | undefined
  failure: {action: 'preview' | 'apply'; failure: MutationFailure} | undefined
  applied: {transactionId: string; documentCount: number; dataset: string} | undefined
}

const INITIAL_STATE: MutatePanelState = {
  text: '',
  autoGenerateArrayKeys: true,
  preview: undefined,
  pending: undefined,
  failure: undefined,
  applied: undefined,
}

export interface MutatePanel {
  state: MutatePanelState
  setText: (text: string) => void
  /** Replaces the mutations with generated ones, and shows the dry run that checked them */
  showGenerated: (text: string, preview: NonNullable<MutatePanelState['preview']>) => void
  setAutoGenerateArrayKeys: (autoGenerateArrayKeys: boolean) => void
  preview: (client: MutateClient, run: MutationRun) => Promise<void>
  /** Resolves with whether the mutations were applied */
  apply: (client: MutateClient, run: MutationRun, dataset: string) => Promise<boolean>
}

export function useMutatePanel(): MutatePanel {
  const [state, setState] = useState<MutatePanelState>(INITIAL_STATE)

  const setText = useCallback((text: string) => {
    setState((current) => ({...current, text}))
  }, [])

  const showGenerated = useCallback(
    (text: string, generatedPreview: NonNullable<MutatePanelState['preview']>) => {
      setState((current) => ({
        ...current,
        text,
        preview: generatedPreview,
        failure: undefined,
        applied: undefined,
      }))
    },
    [],
  )

  const setAutoGenerateArrayKeys = useCallback((autoGenerateArrayKeys: boolean) => {
    setState((current) => ({...current, autoGenerateArrayKeys}))
  }, [])

  const preview = useCallback(async (client: MutateClient, run: MutationRun) => {
    setState((current) => ({
      ...current,
      pending: 'preview',
      failure: undefined,
      applied: undefined,
    }))
    try {
      const result = await previewMutations(client, run.mutations, run.options)
      setState((current) => ({...current, pending: undefined, preview: {key: run.key, result}}))
    } catch (error) {
      const failure = readMutationFailure(error)
      setState((current) => ({
        ...current,
        pending: undefined,
        preview: undefined,
        failure: {action: 'preview', failure},
      }))
    }
  }, [])

  const apply = useCallback(async (client: MutateClient, run: MutationRun, dataset: string) => {
    setState((current) => ({...current, pending: 'apply', failure: undefined}))
    try {
      const applied = await applyMutations(client, run.mutations, run.options)
      setState((current) => ({
        ...current,
        pending: undefined,
        // What it showed is what the dataset holds now
        preview: undefined,
        applied: {
          transactionId: applied.transactionId,
          documentCount: applied.documentIds.length,
          dataset,
        },
      }))
      return true
    } catch (error) {
      const failure = readMutationFailure(error)
      setState((current) => ({
        ...current,
        pending: undefined,
        failure: {action: 'apply', failure},
      }))
      return false
    }
  }, [])

  return {state, setText, showGenerated, setAutoGenerateArrayKeys, preview, apply}
}

function describeOperation(operation: ChangeOperation, t: TFunction<'vision'>): string {
  switch (operation) {
    case 'create':
      return t('vision.mutate.operation.create')
    case 'update':
      return t('vision.mutate.operation.update')
    case 'delete':
      return t('vision.mutate.operation.delete')
    case 'none':
      return t('vision.mutate.operation.none')
    default: {
      const unknownOperation: never = operation
      return String(unknownOperation)
    }
  }
}

const OPERATION_TONES: Record<ChangeOperation, BadgeTone> = {
  create: 'positive',
  update: 'primary',
  delete: 'critical',
  none: 'default',
}

function toJson(document: Record<string, unknown> | null, hiddenPaths: string[][]): string {
  return document === null ? '' : `${JSON.stringify(omitFields(document, hiddenPaths), null, 2)}\n`
}

function ChangeRow(props: {change: DocumentChange; hiddenPaths: string[][]; expanded: boolean}) {
  const {change, hiddenPaths} = props
  const {t} = useTranslation(visionLocaleNamespace)
  const [expanded, setExpanded] = useState(props.expanded)
  const diffId = useId()
  const changed = change.operation !== 'none'
  return (
    <Card borderBottom data-testid="vision-mutate-change" paddingX={3} paddingY={2}>
      <Flex alignItems="center" gap={2}>
        <Badge
          data-testid="vision-mutate-operation"
          fontSize={0}
          tone={OPERATION_TONES[change.operation]}
        >
          {describeOperation(change.operation, t)}
        </Badge>
        <Box flexBasis="0%" flexGrow={1} minWidth="0">
          <Text data-testid="vision-mutate-document-id" size={1} truncate={1} as="div" trim={true}>
            <code>{change.id}</code>
          </Text>
        </Box>
        {changed && (
          <Button
            padding={2}
            aria-controls={diffId}
            aria-expanded={expanded}
            data-testid="vision-mutate-change-toggle"
            iconStart={expanded ? ChevronDownIcon : ChevronRightIcon}
            // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
            level="tertiary"
            onClick={() => setExpanded((value) => !value)}
            text={t('vision.mutate.changes')}
          />
        )}
      </Flex>
      {changed && expanded && (
        <Box id={diffId} paddingTop={2}>
          <DiffBoundary
            renderFallback={(retry) => (
              <Flex alignItems="center" gap={2}>
                <Text muted size={1} as="div" trim={true}>
                  {t('vision.mutate.changes-failed')}
                </Text>
                <Button
                  padding={2}
                  // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
                  level="secondary"
                  onClick={retry}
                  text={t('vision.mutate.changes-retry')}
                />
              </Flex>
            )}
          >
            <Suspense fallback={<DelayedSpinner />}>
              <CodeDiffLoader
                lang="json"
                next={toJson(change.after, hiddenPaths)}
                previous={toJson(change.before, hiddenPaths)}
              />
            </Suspense>
          </DiffBoundary>
        </Box>
      )}
    </Card>
  )
}

function PreviewResult(props: {
  preview: MutationPreview
  /** The dry run ran other mutations, or against another dataset or with other options */
  stale: boolean
  hiddenFields: string[]
}) {
  const {preview, stale, hiddenFields} = props
  const {t} = useTranslation(visionLocaleNamespace)
  const hiddenPaths = useMemo(() => parseFieldPaths(hiddenFields), [hiddenFields])
  const changed = preview.changes.filter((change) => change.operation !== 'none').length
  return (
    <Flex data-testid="vision-mutate-preview-result" flexDirection="column" gap={3} minHeight="0">
      <Flex alignItems="center" flexShrink={0} flexWrap="wrap" gap={2}>
        <Label muted size={0}>
          {t('vision.mutate.preview-heading')}
        </Label>
        <Text data-testid="vision-mutate-summary" muted size={1} as="div" trim={true}>
          {t('vision.mutate.summary', {changed, unchanged: preview.changes.length - changed})}
        </Text>
      </Flex>
      {stale && (
        <Text data-testid="vision-mutate-stale" size={1} as="div" trim={true}>
          {t('vision.mutate.stale')}
        </Text>
      )}
      {preview.changes.length === 0 ? (
        <Text muted size={1} as="div" trim={true}>
          {t('vision.mutate.no-documents')}
        </Text>
      ) : (
        <Card border className={styles.drawerScroller} radius={2}>
          {preview.changes.map((change, index) => (
            <ChangeRow
              change={change}
              expanded={index < EXPANDED_CHANGES}
              hiddenPaths={hiddenPaths}
              key={change.id}
            />
          ))}
        </Card>
      )}
      {preview.notShown > 0 && (
        <Text muted size={1} as="div" trim={true}>
          {t('vision.mutate.not-shown', {count: preview.notShown})}
        </Text>
      )}
      {hiddenFields.length > 0 && changed > 0 && (
        <Text muted size={1} as="div" trim={true}>
          {t('vision.mutate.hiding', {fields: hiddenFields.join(', ')})}
        </Text>
      )}
    </Flex>
  )
}

export interface MutateTabProps {
  mutate: MutatePanel
  /** The tab's client: its dataset is where the mutations go */
  client: GenerateMutationsClient & AiCreditsClient
  dataset: string
  /** Requests are refused while the tab's API version is unfinished */
  canRequest: boolean
  /** The shown result, whose documents the templates aim at */
  result: unknown
  /** Fields the diffs leave out, as History's do */
  hiddenFields: string[]
}

/**
 * Authoring and testing mutations: written as the Mutations API takes them, run as a dry run
 * that compares each document they touch as it is with what they would make it, and applied in
 * one transaction once the dry run of exactly those mutations has been seen
 */
export function MutateTab(props: MutateTabProps) {
  const {mutate, client, dataset, canRequest, result, hiddenFields} = props
  const {t} = useTranslation(visionLocaleNamespace)
  const telemetry = useVisionTelemetry()
  const {state} = mutate
  const {generateMutations: canGenerate} = useAiFeatures()
  const [generatorState, setGeneratorOpen] = useState(false)
  const generatorOpen = canGenerate && generatorState

  const input = useMemo(() => readMutations(state.text), [state.text])
  const options = useMemo(
    (): MutationOptions => ({autoGenerateArrayKeys: state.autoGenerateArrayKeys}),
    [state.autoGenerateArrayKeys],
  )
  const run = useMemo((): MutationRun | undefined => {
    if (input.status !== 'valid') return undefined
    return {
      key: mutationRunKey(dataset, input.mutations, options),
      mutations: input.mutations,
      options,
    }
  }, [dataset, input, options])
  const documents = useMemo(() => documentsInResult(result), [result])

  const previewIsCurrent = run !== undefined && state.preview?.key === run.key
  const previewChanges = state.preview
    ? state.preview.result.changes.some((change) => change.operation !== 'none') ||
      state.preview.result.notShown > 0
    : false
  const canApply = canRequest && previewIsCurrent && previewChanges && !state.pending
  const canAdd = input.status === 'empty' || input.status === 'valid'

  const addTemplate = (template: MutationTemplate) => {
    const next = addMutation(state.text, createMutationTemplate(template, documents))
    if (next === undefined) return
    telemetry.mutateUsed(`add-${template}`)
    mutate.setText(next)
  }
  const applyPreviewed = async () => {
    if (!run || !previewIsCurrent) return
    telemetry.mutateUsed('apply')
    await mutate.apply(client, run, dataset)
  }
  const hasOutcome =
    state.failure !== undefined || state.applied !== undefined || state.preview !== undefined

  return (
    <Flex data-testid="vision-mutate" flexDirection="column" height="100%">
      {/* Scrolls only in a drawer too short for the least room the editor takes */}
      <Flex
        className={styles.nestedScroll}
        flexBasis="0%"
        flexDirection="column"
        flexGrow={1}
        gap={4}
        minHeight="0"
        overflow="auto"
        padding={3}
      >
        <Text muted size={1} as="div" trim={true}>
          {t('vision.mutate.description')}
        </Text>
        {generatorOpen && (
          <GenerateMutationsBar
            client={client}
            dataset={dataset}
            mutationOptions={options}
            onClose={() => setGeneratorOpen(false)}
            onGenerated={(text, preview) => {
              mutate.showGenerated(text, preview)
              setGeneratorOpen(false)
            }}
            onOpenAttempt={(text) => {
              mutate.setText(text)
              setGeneratorOpen(false)
            }}
            result={result}
          />
        )}
        {/* What a dry run or an apply returned is as tall as it needs up to half the room, its
            changes scrolling past that; the editor takes the rest */}
        <Grid
          flexBasis="0%"
          flexGrow={1}
          gap={4}
          gridTemplateRows={
            hasOutcome ? 'minmax(140px, 1fr) fit-content(50%)' : 'minmax(140px, 1fr)'
          }
          minHeight="280px"
        >
          <Flex flexDirection="column" gap={2} minHeight="0">
            <JsonEditor
              actions={
                <Flex alignItems="center" gap={1}>
                  {canGenerate && !generatorOpen && (
                    <AgentActionsTooltip title={t('vision.mutate.generate.button')}>
                      <IconButton
                        aria-label={t('vision.mutate.generate.button')}
                        data-testid="vision-mutate-generate"
                        icon={AnimatedSparklesIcon}
                        // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
                        level="tertiary"
                        onClick={() => setGeneratorOpen(true)}
                      />
                    </AgentActionsTooltip>
                  )}
                  <VisionMenuButton
                    button={
                      <Button
                        padding={2}
                        data-testid="vision-mutate-add"
                        disabled={!canAdd}
                        iconStart={AddIcon}
                        // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
                        level="tertiary"
                        text={t('vision.mutate.add')}
                      />
                    }
                    menu={
                      <VisionMenu>
                        <VisionMenuItem
                          data-testid="vision-mutate-add-patch"
                          onClick={() => addTemplate('patch')}
                          text={
                            documents.length > 0
                              ? t('vision.mutate.add.patch-result')
                              : t('vision.mutate.add.patch')
                          }
                        />
                        <VisionMenuItem
                          data-testid="vision-mutate-add-create"
                          onClick={() => addTemplate('create')}
                          text={t('vision.mutate.add.create')}
                        />
                        <VisionMenuItem
                          data-testid="vision-mutate-add-delete"
                          onClick={() => addTemplate('delete')}
                          text={
                            documents.length > 0
                              ? t('vision.mutate.add.delete-result')
                              : t('vision.mutate.add.delete')
                          }
                        />
                      </VisionMenu>
                    }
                  />
                </Flex>
              }
              label={t('vision.mutate.mutations')}
              onChange={mutate.setText}
              testId="vision-mutate-editor"
              value={state.text}
            />
            {input.status === 'invalid-json' && (
              <Text data-testid="vision-mutate-invalid" size={1} as="div" trim={true}>
                {t('vision.mutate.invalid-json', {message: input.message})}
              </Text>
            )}
            {input.status === 'not-a-list' && (
              <Text data-testid="vision-mutate-invalid" size={1} as="div" trim={true}>
                {t('vision.mutate.not-a-list')}
              </Text>
            )}
            {input.status === 'invalid-mutation' && (
              <Text data-testid="vision-mutate-invalid" size={1} as="div" trim={true}>
                {t('vision.mutate.invalid-mutation', {index: input.index})}
              </Text>
            )}
          </Flex>
          {hasOutcome && (
            <Flex
              className={styles.nestedScroll}
              data-testid="vision-mutate-outcome"
              flexDirection="column"
              gap={4}
              minHeight="0"
              overflow="auto"
              // Room for the last line of text, which Text draws a few pixels below its box
              paddingBottom={2}
            >
              {state.failure && (
                <Card
                  border
                  data-testid="vision-mutate-failure"
                  padding={3}
                  radius={2}
                  tone="critical"
                >
                  <Stack gap={3}>
                    <Text size={1} weight="medium" as="div" trim={true} tone="critical">
                      {state.failure.action === 'preview'
                        ? t('vision.mutate.preview-failed')
                        : t('vision.mutate.apply-failed')}
                    </Text>
                    <Text size={1} as="div" trim={true} tone="critical">
                      {state.failure.failure.message}
                    </Text>
                    {state.failure.failure.items.map((item) => (
                      <Text
                        key={`${item.index}:${item.message}`}
                        size={1}
                        as="div"
                        trim={true}
                        tone="critical"
                      >
                        {t('vision.mutate.failure-item', {
                          index: item.index,
                          message: item.message,
                        })}
                      </Text>
                    ))}
                  </Stack>
                </Card>
              )}
              {state.applied && (
                <Card
                  border
                  data-testid="vision-mutate-applied"
                  padding={3}
                  radius={2}
                  tone="positive"
                >
                  <Text size={1} as="div" trim={true} tone="positive">
                    {t('vision.mutate.applied', {
                      dataset: state.applied.dataset,
                      transactionId: state.applied.transactionId,
                      count: state.applied.documentCount,
                    })}
                  </Text>
                </Card>
              )}
              {state.preview && (
                <PreviewResult
                  hiddenFields={hiddenFields}
                  preview={state.preview.result}
                  stale={!previewIsCurrent}
                />
              )}
            </Flex>
          )}
        </Grid>
      </Flex>
      <Box borderTop flexShrink={0} padding={3}>
        <Stack gap={4}>
          <SwitchField
            checked={state.autoGenerateArrayKeys}
            description={t('vision.mutate.auto-keys.description')}
            onChange={mutate.setAutoGenerateArrayKeys}
            testId="vision-mutate-auto-keys"
            title={t('vision.mutate.auto-keys')}
          />
          <Flex alignItems="center" flexWrap="wrap" gap={2}>
            <Button
              padding={2}
              data-testid="vision-mutate-preview"
              disabled={!run || !canRequest || state.pending !== undefined}
              // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- button level, not user-facing copy
              level="secondary"
              loading={state.pending === 'preview'}
              onClick={() => {
                if (!run) return
                telemetry.mutateUsed('preview')
                void mutate.preview(client, run)
              }}
              text={t('vision.mutate.preview')}
            />
            <Button
              padding={2}
              data-testid="vision-mutate-apply"
              disabled={!canApply}
              loading={state.pending === 'apply'}
              onClick={() => void applyPreviewed()}
              text={t('vision.mutate.apply', {dataset})}
              tone="critical"
            />
            {run && !previewIsCurrent && (
              <Text muted size={1} as="div" trim={true}>
                {t('vision.mutate.apply-needs-preview')}
              </Text>
            )}
          </Flex>
        </Stack>
      </Box>
    </Flex>
  )
}

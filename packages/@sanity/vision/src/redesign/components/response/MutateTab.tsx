import {Badge} from '@astryxdesign/core/Badge'
import {Button} from '@astryxdesign/core/Button'
import {Grid} from '@astryxdesign/core/Grid'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {IconButton} from '@astryxdesign/core/IconButton'
import {VStack} from '@astryxdesign/core/VStack'
import {AddIcon} from '@sanity/icons/Add'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import {Suspense, useCallback, useId, useMemo, useState} from 'react'
import {useTranslation, type TFunction} from 'sanity/i18n'

import {useVisionTelemetry} from '../../../__telemetry__/useVisionTelemetry'
import {DelayedSpinner} from '../../../components/DelayedSpinner'
import {visionLocaleNamespace} from '../../../i18n'
import {BADGE_VARIANTS} from '../../../ui/badge'
import {layoutStyles} from '../../../ui/layout'
import {VisionCard} from '../../../ui/VisionCard'
import {VisionLabel} from '../../../ui/VisionLabel'
import {VisionText} from '../../../ui/VisionText'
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

const OPERATION_TONES: Record<ChangeOperation, keyof typeof BADGE_VARIANTS> = {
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
    <VisionCard borderBottom data-testid="vision-mutate-change" paddingX={3} paddingY={2}>
      <HStack align="center" gap={2}>
        <Badge
          label={describeOperation(change.operation, t)}
          variant={BADGE_VARIANTS[OPERATION_TONES[change.operation]]}
          data-testid="vision-mutate-operation"
        />
        <VStack xstyle={[layoutStyles.minWidth0, layoutStyles.grow]}>
          <VisionText data-testid="vision-mutate-document-id" size={1} truncate={1} as="div">
            <code>{change.id}</code>
          </VisionText>
        </VStack>
        {changed && (
          <Button
            label={t('vision.mutate.changes')}
            variant="ghost"
            icon={<Icon icon={expanded ? ChevronDownIcon : ChevronRightIcon} />}
            size="sm"
            aria-controls={diffId}
            aria-expanded={expanded}
            data-testid="vision-mutate-change-toggle"
            onClick={() => setExpanded((value) => !value)}
          />
        )}
      </HStack>
      {changed && expanded && (
        <VStack id={diffId} paddingBlockStart={2}>
          <DiffBoundary
            renderFallback={(retry) => (
              <HStack align="center" gap={2}>
                <VisionText muted size={1} as="div">
                  {t('vision.mutate.changes-failed')}
                </VisionText>
                <Button
                  label={t('vision.mutate.changes-retry')}
                  variant="secondary"
                  size="sm"
                  onClick={retry}
                />
              </HStack>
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
        </VStack>
      )}
    </VisionCard>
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
    <VStack data-testid="vision-mutate-preview-result" gap={3} xstyle={layoutStyles.minHeight0}>
      <HStack align="center" wrap="wrap" gap={2} xstyle={layoutStyles.noShrink}>
        <VisionLabel muted size={0}>
          {t('vision.mutate.preview-heading')}
        </VisionLabel>
        <VisionText data-testid="vision-mutate-summary" muted size={1} as="div">
          {t('vision.mutate.summary', {changed, unchanged: preview.changes.length - changed})}
        </VisionText>
      </HStack>
      {stale && (
        <VisionText data-testid="vision-mutate-stale" size={1} as="div">
          {t('vision.mutate.stale')}
        </VisionText>
      )}
      {preview.changes.length === 0 ? (
        <VisionText muted size={1} as="div">
          {t('vision.mutate.no-documents')}
        </VisionText>
      ) : (
        <VisionCard border className={styles.drawerScroller} radius={2}>
          {preview.changes.map((change, index) => (
            <ChangeRow
              change={change}
              expanded={index < EXPANDED_CHANGES}
              hiddenPaths={hiddenPaths}
              key={change.id}
            />
          ))}
        </VisionCard>
      )}
      {preview.notShown > 0 && (
        <VisionText muted size={1} as="div">
          {t('vision.mutate.not-shown', {count: preview.notShown})}
        </VisionText>
      )}
      {hiddenFields.length > 0 && changed > 0 && (
        <VisionText muted size={1} as="div">
          {t('vision.mutate.hiding', {fields: hiddenFields.join(', ')})}
        </VisionText>
      )}
    </VStack>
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
    <VStack data-testid="vision-mutate" height="100%">
      {/* Scrolls only in a drawer too short for the least room the editor takes */}
      <VStack
        className={styles.nestedScroll}
        gap={5}
        padding={3}
        xstyle={[layoutStyles.minHeight0, layoutStyles.overflowAuto, layoutStyles.grow]}
      >
        <VisionText muted size={1} as="div">
          {t('vision.mutate.description')}
        </VisionText>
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
          gap={5}
          minHeight={280}
          xstyle={[
            layoutStyles.grow,
            layoutStyles.gridRows(
              hasOutcome ? 'minmax(140px, 1fr) fit-content(50%)' : 'minmax(140px, 1fr)',
            ),
          ]}
        >
          <VStack gap={2} xstyle={layoutStyles.minHeight0}>
            <JsonEditor
              actions={
                <HStack align="center" gap={1}>
                  {canGenerate && !generatorOpen && (
                    <AgentActionsTooltip title={t('vision.mutate.generate.button')}>
                      <IconButton
                        label={t('vision.mutate.generate.button')}
                        variant="ghost"
                        icon={<Icon icon={AnimatedSparklesIcon} />}
                        size="sm"
                        data-testid="vision-mutate-generate"
                        onClick={() => setGeneratorOpen(true)}
                      />
                    </AgentActionsTooltip>
                  )}
                  <VisionMenuButton
                    button={
                      <Button
                        label={t('vision.mutate.add')}
                        variant="ghost"
                        icon={<Icon icon={AddIcon} />}
                        size="sm"
                        data-testid="vision-mutate-add"
                        isDisabled={!canAdd}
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
                </HStack>
              }
              label={t('vision.mutate.mutations')}
              onChange={mutate.setText}
              testId="vision-mutate-editor"
              value={state.text}
            />
            {input.status === 'invalid-json' && (
              <VisionText data-testid="vision-mutate-invalid" size={1} as="div">
                {t('vision.mutate.invalid-json', {message: input.message})}
              </VisionText>
            )}
            {input.status === 'not-a-list' && (
              <VisionText data-testid="vision-mutate-invalid" size={1} as="div">
                {t('vision.mutate.not-a-list')}
              </VisionText>
            )}
            {input.status === 'invalid-mutation' && (
              <VisionText data-testid="vision-mutate-invalid" size={1} as="div">
                {t('vision.mutate.invalid-mutation', {index: input.index})}
              </VisionText>
            )}
          </VStack>
          {hasOutcome && (
            <VStack
              className={styles.nestedScroll}
              data-testid="vision-mutate-outcome"
              gap={5}
              paddingBlockEnd={2}
              xstyle={[layoutStyles.minHeight0, layoutStyles.overflowAuto]}
            >
              {state.failure && (
                <VisionCard
                  border
                  data-testid="vision-mutate-failure"
                  padding={3}
                  radius={2}
                  tone="critical"
                >
                  <VStack gap={3}>
                    <VisionText size={1} weight="medium" as="div" tone="critical">
                      {state.failure.action === 'preview'
                        ? t('vision.mutate.preview-failed')
                        : t('vision.mutate.apply-failed')}
                    </VisionText>
                    <VisionText size={1} as="div" tone="critical">
                      {state.failure.failure.message}
                    </VisionText>
                    {state.failure.failure.items.map((item) => (
                      <VisionText
                        key={`${item.index}:${item.message}`}
                        size={1}
                        as="div"
                        tone="critical"
                      >
                        {t('vision.mutate.failure-item', {
                          index: item.index,
                          message: item.message,
                        })}
                      </VisionText>
                    ))}
                  </VStack>
                </VisionCard>
              )}
              {state.applied && (
                <VisionCard
                  border
                  data-testid="vision-mutate-applied"
                  padding={3}
                  radius={2}
                  tone="positive"
                >
                  <VisionText size={1} as="div" tone="positive">
                    {t('vision.mutate.applied', {
                      dataset: state.applied.dataset,
                      transactionId: state.applied.transactionId,
                      count: state.applied.documentCount,
                    })}
                  </VisionText>
                </VisionCard>
              )}
              {state.preview && (
                <PreviewResult
                  hiddenFields={hiddenFields}
                  preview={state.preview.result}
                  stale={!previewIsCurrent}
                />
              )}
            </VStack>
          )}
        </Grid>
      </VStack>
      <VStack padding={3} xstyle={[layoutStyles.noShrink, layoutStyles.borderTop]}>
        <VStack gap={5}>
          <SwitchField
            checked={state.autoGenerateArrayKeys}
            description={t('vision.mutate.auto-keys.description')}
            onChange={mutate.setAutoGenerateArrayKeys}
            testId="vision-mutate-auto-keys"
            title={t('vision.mutate.auto-keys')}
          />
          <HStack align="center" wrap="wrap" gap={2}>
            <Button
              label={t('vision.mutate.preview')}
              variant="secondary"
              size="sm"
              data-testid="vision-mutate-preview"
              isDisabled={!run || !canRequest || state.pending !== undefined}
              isLoading={state.pending === 'preview'}
              onClick={() => {
                if (!run) return
                telemetry.mutateUsed('preview')
                void mutate.preview(client, run)
              }}
            />
            <Button
              label={t('vision.mutate.apply', {dataset})}
              variant="destructive"
              size="sm"
              data-testid="vision-mutate-apply"
              isDisabled={!canApply}
              isLoading={state.pending === 'apply'}
              onClick={() => void applyPreviewed()}
            />
            {run && !previewIsCurrent && (
              <VisionText muted size={1} as="div">
                {t('vision.mutate.apply-needs-preview')}
              </VisionText>
            )}
          </HStack>
        </VStack>
      </VStack>
    </VStack>
  )
}

import {Badge} from '@astryxdesign/core/Badge'
import {Button} from '@astryxdesign/core/Button'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {VStack} from '@astryxdesign/core/VStack'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import {SparklesIcon} from '@sanity/icons/Sparkles'
import {dequal} from 'dequal/lite'
import {type ReactNode, Suspense, use, useId, useMemo, useState} from 'react'
import {useDateTimeFormat} from 'sanity'
import {useTranslation, type TFunction} from 'sanity/i18n'

import {useVisionTelemetry} from '../../../__telemetry__/useVisionTelemetry'
import {DelayedSpinner} from '../../../components/DelayedSpinner'
import {visionLocaleNamespace} from '../../../i18n'
import {BADGE_VARIANTS} from '../../../ui/badge'
import {layoutStyles} from '../../../ui/layout'
import {VisionCard} from '../../../ui/VisionCard'
import {VisionText} from '../../../ui/VisionText'
import {formatMeasuredDuration} from '../../../util/formatDuration'
import {
  type AiLintFinding,
  type AiQueryChange,
  type FetchHistoryEntry,
  type FetchReason,
} from '../../store/types'
import {omitFields, parseFieldPaths} from '../../util/omitFields'
import {formatExecutionTime} from '../../util/queryNetwork'
import {
  formatQueryForDiff,
  getRequestChanges,
  type RequestChange,
  type RequestChangeId,
} from '../../util/requestChanges'
import {sortSyncTags} from '../../util/syncTags'
import * as styles from './historyTab.module.css'
import {CodeDiffLoader, DiffBoundary} from './LazyCodeDiff'
import * as motion from './responseTabs.module.css'
import {RichText} from './RichText'

function describeFetchReason(reason: FetchReason, t: TFunction<'vision'>): string {
  switch (reason.type) {
    case 'manual':
      return t('vision.history.reason.manual')
    case 'shortcut':
      return t('vision.history.reason.shortcut')
    case 'options':
      return t('vision.history.reason.options')
    case 'load':
      return t('vision.history.reason.load')
    case 'resume':
      return t('vision.history.reason.resume')
    case 'generated':
      return reason.ai ? describeAiAction(reason.ai, t) : t('vision.history.reason.generated')
    case 'paste':
      return t('vision.history.reason.paste')
    case 'link':
      return t('vision.history.reason.link')
    case 'live':
      return reason.matchedTags.length > 0
        ? t('vision.history.reason.live')
        : t('vision.history.reason.live-restart')
    default: {
      const exhaustive: never = reason
      return String(exhaustive)
    }
  }
}

function describeAiAction(change: AiQueryChange, t: TFunction<'vision'>): string {
  switch (change.action) {
    case 'generate':
      return t('vision.history.reason.ai.generate')
    case 'edit':
      return t('vision.history.reason.ai.edit')
    case 'fix-lint':
      return t('vision.history.reason.ai.fix-lint')
    case 'improve':
      return t('vision.history.reason.ai.improve')
    case 'fit-document-list':
      return t('vision.history.reason.ai.fit-document-list')
    default: {
      const exhaustive: never = change
      return String(exhaustive)
    }
  }
}

const SEVERITY_TONE = {
  error: 'critical',
  warning: 'caution',
  info: 'primary',
  hint: 'default',
} as const satisfies Record<AiLintFinding['severity'], string>

function AiSection(props: {label: string; children: ReactNode}) {
  return (
    <VStack gap={2}>
      <VisionText muted size={0} weight="medium" as="div">
        {props.label}
      </VisionText>
      {props.children}
    </VStack>
  )
}

/**
 * What an AI action that wrote the query was given: the description the user wrote, the lint
 * findings it fixed, or the explanation it followed. The panel that ran it clears once the query
 * is in the editor, so this is where it can be read again.
 */
function AiTrigger(props: {change: AiQueryChange}) {
  const {change} = props
  const {t} = useTranslation(visionLocaleNamespace)
  let content: ReactNode
  switch (change.action) {
    case 'generate':
    case 'edit':
      content = (
        <AiSection label={t('vision.history.ai.prompt')}>
          <VisionText
            className={styles.prompt}
            data-testid="vision-history-ai-prompt"
            size={1}
            as="div"
          >
            {change.prompt}
          </VisionText>
        </AiSection>
      )
      break
    case 'fix-lint':
      content = (
        <AiSection label={t('vision.history.ai.lint-findings')}>
          <VStack as="ul" className={styles.list} data-testid="vision-history-ai-findings" gap={2}>
            {change.findings.map((finding, index) => (
              <HStack align="start" as="li" gap={2} key={index}>
                <Badge
                  label={finding.severity}
                  variant={BADGE_VARIANTS[SEVERITY_TONE[finding.severity]]}
                />
                <VStack gap={2} xstyle={layoutStyles.grow}>
                  <VisionText size={1} as="div">
                    <RichText text={finding.message} />
                  </VisionText>
                  <VisionText muted size={0} as="div">
                    {t('vision.history.ai.lint-location', {
                      line: finding.line,
                      column: finding.column,
                    })}
                  </VisionText>
                </VStack>
              </HStack>
            ))}
          </VStack>
        </AiSection>
      )
      break
    case 'improve':
      content = (
        <>
          {change.summary && (
            <AiSection label={t('vision.history.ai.explanation')}>
              <VisionText className={styles.prompt} size={1} as="div">
                <RichText text={change.summary} />
              </VisionText>
            </AiSection>
          )}
          {change.suggestions.length > 0 && (
            <AiSection label={t('vision.history.ai.suggestions')}>
              <VStack
                as="ol"
                className={styles.list}
                data-testid="vision-history-ai-suggestions"
                gap={2}
              >
                {change.suggestions.map((suggestion, index) => (
                  <HStack as="li" gap={2} key={index}>
                    <VisionText muted size={1} as="span">
                      {index + 1}.
                    </VisionText>
                    <VisionText className={styles.prompt} size={1} as="div">
                      <RichText text={suggestion} />
                    </VisionText>
                  </HStack>
                ))}
              </VStack>
            </AiSection>
          )}
        </>
      )
      break
    case 'fit-document-list':
      content = (
        <VisionText muted size={1} as="div">
          {t('vision.history.ai.fit-document-list')}
        </VisionText>
      )
      break
    default: {
      const exhaustive: never = change
      content = String(exhaustive)
    }
  }
  return (
    <VisionCard
      className={styles.trigger}
      data-action={change.action}
      data-testid="vision-history-ai"
      padding={3}
      radius={2}
      tone="suggest"
    >
      <HStack gap={3}>
        <VisionText className={styles.icon} size={1} as="div">
          <SparklesIcon />
        </VisionText>
        <VStack gap={3} xstyle={layoutStyles.grow}>
          {content}
        </VStack>
      </HStack>
    </VisionCard>
  )
}

function describeRequestChange(id: RequestChangeId, t: TFunction<'vision'>): string {
  switch (id) {
    case 'query':
      return t('vision.history.diff.query')
    case 'params':
      return t('vision.history.diff.params')
    case 'url':
      return t('vision.history.diff.url')
    default: {
      const exhaustive: never = id
      return String(exhaustive)
    }
  }
}

function toJson(value: unknown): string {
  // Indented like the copied and exported JSON, so a changed value is a changed line
  return `${JSON.stringify(value, null, 2)}\n`
}

function DiffSection(props: {
  label: string
  testId: string
  actions?: ReactNode
  children: ReactNode
}) {
  const {label, testId, actions, children} = props
  return (
    <VStack data-testid={testId} gap={2}>
      <HStack align="center" wrap="wrap" gap={2}>
        <VisionText size={1} weight="medium" as="div">
          {label}
        </VisionText>
        {actions}
      </HStack>
      {children}
    </VStack>
  )
}

interface QueryDiffTexts {
  previous: string
  next: string
}

function QueryDiff(props: {texts: Promise<QueryDiffTexts>}) {
  const {t} = useTranslation(visionLocaleNamespace)
  const {previous, next} = use(props.texts)
  if (previous === next) {
    return (
      <VisionText data-testid="vision-history-query-formatting-only" muted size={1} as="div">
        {t('vision.history.diff.query-formatting-only')}
      </VisionText>
    )
  }
  return <CodeDiffLoader lang="text" next={next} previous={previous} />
}

function HistoryEntry(props: {
  entry: FetchHistoryEntry
  /** The successful fetch before this one, which the request and result are compared with */
  previous: FetchHistoryEntry | undefined
  /** Fields left out of the diff, as set in the settings, and split into path segments */
  hiddenFields: string[]
  hiddenPaths: string[][]
}) {
  const {entry, previous, hiddenFields, hiddenPaths} = props
  const {t} = useTranslation(visionLocaleNamespace)
  const telemetry = useVisionTelemetry()
  const formatTime = useDateTimeFormat({timeStyle: 'medium'})
  const notApplicable = t('result.timing-not-applicable')
  const [expanded, setExpanded] = useState(false)
  const [showHidden, setShowHidden] = useState(false)
  const changesId = useId()
  const ai = entry.reason.type === 'generated' ? entry.reason.ai : undefined
  // A query an AI action wrote is compared with the one the action started from, which may have
  // been edited since the previous fetch; the params and URL are compared with that fetch
  const queryBefore = ai ? ai.fromQuery : previous?.query
  const requestChanges = useMemo(() => {
    const changes = previous ? getRequestChanges(previous, entry) : []
    if (!ai) return changes
    const rest = changes.filter((change) => change.id !== 'query')
    if (ai.fromQuery === entry.query) return rest
    const query: RequestChange = {
      id: 'query',
      previous: ai.fromQuery,
      next: entry.query,
      lang: 'text',
    }
    return [query, ...rest]
  }, [ai, entry, previous])
  // Formatted once the changes are shown. The promise is made here rather than in `QueryDiff`,
  // which suspends on it, since a component that suspends while mounting keeps no state or memo
  const queryTexts = useMemo(() => {
    if (!expanded || queryBefore === undefined || queryBefore === entry.query) return undefined
    return Promise.all([formatQueryForDiff(queryBefore), formatQueryForDiff(entry.query)]).then(
      ([previousText, nextText]) => ({previous: previousText, next: nextText}),
    )
  }, [entry.query, expanded, queryBefore])
  const nextResult = entry.result
  const previousResult = previous?.result
  const resultComparable =
    entry.resultChange === 'changed' && nextResult !== undefined && previousResult !== undefined
  const comparable = resultComparable || requestChanges.length > 0
  // The results without the hidden fields, which change with every revision
  const shown = useMemo(() => {
    if (!resultComparable || hiddenPaths.length === 0) return undefined
    const previousShown = omitFields(previousResult.value, hiddenPaths)
    const nextShown = omitFields(nextResult.value, hiddenPaths)
    // Results without hidden fields come back as they are, and there is nothing to hide then
    if (previousShown === previousResult.value && nextShown === nextResult.value) return undefined
    return {previous: previousShown, next: nextShown, same: dequal(previousShown, nextShown)}
  }, [hiddenPaths, nextResult, previousResult, resultComparable])
  const onlyHiddenChanged = shown?.same === true
  // When only hidden fields changed, the diff without them would be empty
  const diffed = shown && !showHidden && !onlyHiddenChanged ? shown : undefined
  const resultDiff = useMemo(() => {
    if (!resultComparable) return undefined
    return {
      previous: toJson(diffed ? diffed.previous : previousResult.value),
      next: toJson(diffed ? diffed.next : nextResult.value),
    }
  }, [diffed, nextResult, previousResult, resultComparable])

  let status: string | undefined
  if (onlyHiddenChanged) {
    status = t('vision.history.only-hidden-changed')
  } else if (entry.resultChange === 'changed' && !resultComparable) {
    status = t('vision.history.changed')
  } else if (entry.resultChange === 'unchanged') {
    status = t(
      requestChanges.length > 0 ? 'vision.history.same-result' : 'vision.history.unchanged',
    )
  } else if (entry.resultChange === 'too-large') {
    status = t('vision.history.too-large')
  }

  return (
    <VisionCard
      borderBottom
      data-testid="vision-history-entry"
      paddingX={3}
      paddingY={2}
      tone={entry.status === 'error' ? 'critical' : 'default'}
    >
      <HStack align="center" wrap="wrap" gap={2}>
        <VisionText
          muted
          size={1}
          as="div"
          tone={entry.status === 'error' ? 'critical' : undefined}
        >
          {formatTime.format(new Date(entry.requestedAt))}
        </VisionText>
        <VisionText
          size={1}
          weight="medium"
          as="div"
          tone={entry.status === 'error' ? 'critical' : undefined}
        >
          <HStack align="center" as="span" gap={2}>
            {ai && (
              <span className={styles.icon}>
                <SparklesIcon />
              </span>
            )}
            {describeFetchReason(entry.reason, t)}
          </HStack>
        </VisionText>
        {entry.reason.type === 'live' &&
          sortSyncTags(entry.reason.matchedTags).map((tag) => <Badge label={tag} key={tag} />)}
        {status && (
          <VisionText
            muted
            size={1}
            as="div"
            tone={entry.status === 'error' ? 'critical' : undefined}
          >
            {status}
          </VisionText>
        )}
        {comparable && (
          <Button
            label={t('vision.history.changes')}
            variant="ghost"
            icon={
              <span className={motion.chevron}>
                <Icon icon={ChevronRightIcon} />
              </span>
            }
            size="sm"
            aria-controls={changesId}
            aria-expanded={expanded}
            data-testid="vision-history-changes-toggle"
            onClick={() => {
              if (!expanded) telemetry.historyUsed('view-changes')
              setExpanded((value) => !value)
            }}
          />
        )}
        <VStack xstyle={layoutStyles.grow} />
        {/* An answer given on this device never reached the CDN, whatever host it was asked of. */}
        {entry.network?.viaCdn && !entry.network.local && (
          <Badge
            label={
              entry.network.cacheHit ? t('vision.history.cdn-cache-hit') : t('vision.history.cdn')
            }
            variant={BADGE_VARIANTS[entry.network.cacheHit ? 'positive' : 'default']}
            data-testid="vision-history-cdn"
          />
        )}
        {entry.status === 'error' ? (
          <Badge label={t('vision.history.failed')} variant="error" />
        ) : (
          <VisionText muted size={1} as="div">
            {`${t('result.execution-time-label')} ${formatExecutionTime(entry.ms, entry.network) ?? notApplicable} · ${t('result.end-to-end-time-label')} ${entry.e2eMs === undefined ? notApplicable : formatMeasuredDuration(entry.e2eMs)}`}
          </VisionText>
        )}
      </HStack>
      {entry.errorMessage && (
        <VStack paddingBlockStart={2}>
          <VisionText
            muted
            size={1}
            truncate={1}
            as="div"
            tone={entry.status === 'error' ? 'critical' : undefined}
          >
            {entry.errorMessage}
          </VisionText>
        </VStack>
      )}
      {ai && (
        <VStack paddingBlockStart={2}>
          <AiTrigger change={ai} />
        </VStack>
      )}
      {comparable && expanded && (
        <VStack
          className={motion.reveal}
          data-testid="vision-history-changes"
          gap={3}
          id={changesId}
          paddingBlockStart={2}
        >
          {previous && (
            <VisionText
              muted
              size={1}
              as="div"
              tone={entry.status === 'error' ? 'critical' : undefined}
            >
              {t('vision.history.compared-with', {
                time: formatTime.format(new Date(previous.requestedAt)),
              })}
            </VisionText>
          )}
          <DiffBoundary
            renderFallback={(retry) => (
              <HStack align="center" gap={2}>
                <VisionText
                  muted
                  size={1}
                  as="div"
                  tone={entry.status === 'error' ? 'critical' : undefined}
                >
                  {t('vision.history.changes-failed')}
                </VisionText>
                <Button
                  label={t('vision.history.changes-retry')}
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    telemetry.historyUsed('retry')
                    retry()
                  }}
                />
              </HStack>
            )}
          >
            <Suspense fallback={<DelayedSpinner />}>
              <VStack gap={3}>
                {requestChanges.map((change) => (
                  <DiffSection
                    key={change.id}
                    label={
                      ai && change.id === 'query'
                        ? t('vision.history.diff.ai-query')
                        : describeRequestChange(change.id, t)
                    }
                    testId={`vision-history-diff-${change.id}`}
                  >
                    {change.id === 'query' && queryTexts ? (
                      <Suspense fallback={<DelayedSpinner />}>
                        <QueryDiff texts={queryTexts} />
                      </Suspense>
                    ) : (
                      <CodeDiffLoader
                        lang={change.lang}
                        next={change.next}
                        previous={change.previous}
                      />
                    )}
                  </DiffSection>
                ))}
                {resultDiff && (
                  <DiffSection
                    actions={
                      shown &&
                      !onlyHiddenChanged && (
                        <>
                          <VisionText
                            data-testid="vision-history-hidden-fields"
                            muted
                            size={1}
                            as="div"
                            tone={entry.status === 'error' ? 'critical' : undefined}
                          >
                            {t(
                              showHidden
                                ? 'vision.history.showing-hidden'
                                : 'vision.history.hiding',
                              {fields: hiddenFields.join(', ')},
                            )}
                          </VisionText>
                          <Button
                            label={t(
                              showHidden
                                ? 'vision.history.hide-hidden'
                                : 'vision.history.show-hidden',
                            )}
                            variant="ghost"
                            size="sm"
                            data-testid="vision-history-hidden-toggle"
                            onClick={() => {
                              if (!showHidden) telemetry.historyUsed('show-hidden')
                              setShowHidden((value) => !value)
                            }}
                          />
                        </>
                      )
                    }
                    label={t('vision.history.diff.result')}
                    testId="vision-history-diff-result"
                  >
                    <CodeDiffLoader
                      lang="json"
                      next={resultDiff.next}
                      previous={resultDiff.previous}
                    />
                  </DiffSection>
                )}
              </VStack>
            </Suspense>
          </DiffBoundary>
        </VStack>
      )}
    </VisionCard>
  )
}

export function HistoryTab(props: {
  history: FetchHistoryEntry[]
  /** Fields left out of the diffs (see `VisionHistoryDiffSettings`) */
  hiddenFields: string[]
}) {
  const {history, hiddenFields} = props
  const {t} = useTranslation(visionLocaleNamespace)
  const hiddenPaths = useMemo(() => parseFieldPaths(hiddenFields), [hiddenFields])
  // Newest first: the entry an entry is compared with is the next successful one in the list
  const previousSuccess = useMemo(() => {
    const previous = new Map<string, FetchHistoryEntry>()
    let older: FetchHistoryEntry | undefined
    for (let index = history.length - 1; index >= 0; index--) {
      const entry = history[index]
      if (older) previous.set(entry.id, older)
      if (entry.status === 'ok') older = entry
    }
    return previous
  }, [history])

  if (history.length === 0) {
    return (
      <VStack padding={3}>
        <VisionText muted size={1} as="div">
          {t('vision.history.empty')}
        </VisionText>
      </VStack>
    )
  }

  return (
    <VStack data-testid="vision-history">
      {history.map((entry) => (
        <HistoryEntry
          entry={entry}
          hiddenFields={hiddenFields}
          hiddenPaths={hiddenPaths}
          key={entry.id}
          previous={previousSuccess.get(entry.id)}
        />
      ))}
    </VStack>
  )
}

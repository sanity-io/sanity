import {Badge} from '@astryxdesign/core/Badge'
import {Button} from '@astryxdesign/core/Button'
import {Card} from '@astryxdesign/core/Card'
import {Heading} from '@astryxdesign/core/Heading'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {IconButton} from '@astryxdesign/core/IconButton'
import {Link} from '@astryxdesign/core/Link'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import {LaunchIcon} from '@sanity/icons/Launch'
import * as stylex from '@stylexjs/stylex'
import {useMemo, useState} from 'react'
import {useObservable} from 'react-rx'
import {catchError, map, of} from 'rxjs'
import {useDocumentStore} from 'sanity'
import {InlineCode} from 'sanity/i18n'

import {BADGE_VARIANT, CARD_VARIANT, type Tone} from '../../ui/tones'
import {formatValue, scenarioDisplayName} from '../trends/data'
import {ciRunUrl, commitUrl, dispatchRunsUrl} from '../trends/links'
import {
  type ComparisonMetric,
  type ComparisonRun,
  type ComparisonVerdict,
  COMPARISONS_QUERY,
  verdictSummary,
} from './data'

// Display order: problems first
const VERDICTS: ComparisonVerdict[] = ['regression', 'improvement', 'inconclusive', 'neutral']

const styles = stylex.create({
  page: {boxSizing: 'border-box', height: '100%', overflowY: 'auto'},
  container: {marginInline: 'auto', maxWidth: 'var(--sanity-container-2)', width: '100%'},
  grow: {flexBasis: '0%', flexGrow: 1},
  metricName: {width: 220},
})

const VERDICT_TONE: Record<ComparisonVerdict, Tone> = {
  regression: 'critical',
  improvement: 'positive',
  neutral: 'default',
  inconclusive: 'caution',
}

const VERDICT_MARK: Record<ComparisonVerdict, string> = {
  regression: '🔴',
  improvement: '🟢',
  neutral: '✅',
  inconclusive: '⚪',
}

interface LiveState {
  runs: ComparisonRun[] | null
  error: string | null
}

/**
 * Every A/B dispatch stores its comparison as a `mode: 'ab'` document — this
 * tool is where those investigations are read back: newest first, each run a
 * card headed by the two commits and its verdict counts, expanding to the
 * per-metric table (reference vs experiment, Δ with its CI, verdict). The
 * Trends tool answers "did something change?"; this one holds the "which
 * commit did it?" evidence.
 */
export function ComparisonsTool() {
  const documentStore = useDocumentStore()
  const [expandedId, setExpandedId] = useState<string | null>(null)

  // Realtime, same pattern as TrendsTool: a dispatched comparison appears
  // when its run completes, without a reload
  const live$ = useMemo(
    () =>
      documentStore.listenQuery(COMPARISONS_QUERY, {}, {tag: 'metrics.comparisons'}).pipe(
        map((result): LiveState => ({runs: result as ComparisonRun[], error: null})),
        catchError((error: unknown) =>
          of<LiveState>({
            runs: null,
            error: error instanceof Error ? error.message : String(error),
          }),
        ),
      ),
    [documentStore],
  )
  const live = useObservable(live$, {runs: null, error: null})

  return (
    <VStack padding={5} xstyle={styles.page}>
      <VStack gap={5} xstyle={styles.container}>
        <VStack gap={3}>
          <Heading level={2}>A/B comparisons</Heading>
          <Text type="supporting" color="secondary" as="div">
            Each entry is one dispatched comparison of two commits (reference → experiment), stored
            when its run completes. Dispatch one from a trend point&apos;s &quot;Copy A/B vs
            previous run&quot; button, or directly:
          </Text>
          <Card padding={3} variant={CARD_VARIANT.transparent}>
            <Text type="supporting" as="div">
              <InlineCode>
                gh workflow run bench.yml -R sanity-io/sanity -f ab_from=&lt;sha&gt; -f
                ab_to=&lt;sha&gt;
              </InlineCode>
            </Text>
          </Card>
          {/* A dispatched run takes ~30 minutes to land here; the runs list
              is where to watch it in the meantime */}
          <HStack>
            <Button
              href={dispatchRunsUrl()}
              target="_blank"
              rel="noreferrer"
              label="Dispatched bench runs on GitHub (opens in a new tab)"
              variant="secondary"
              icon={<Icon icon={LaunchIcon} />}
            >
              Dispatched runs
            </Button>
          </HStack>
        </VStack>

        {live.error && (
          <Card padding={5} variant={CARD_VARIANT.critical}>
            <Text type="supporting" as="div">
              Failed to load comparisons: {live.error}
            </Text>
          </Card>
        )}
        {!live.error && live.runs === null && (
          <Text type="supporting" color="secondary" as="div">
            Loading…
          </Text>
        )}
        {live.runs?.length === 0 && (
          <Card padding={5} variant={CARD_VARIANT.transparent}>
            <Text type="supporting" color="secondary" as="div">
              No comparisons stored yet.
            </Text>
          </Card>
        )}

        {live.runs?.map((run) => (
          <ComparisonCard
            key={run._id}
            run={run}
            expanded={expandedId === run._id}
            onToggle={() => setExpandedId((current) => (current === run._id ? null : run._id))}
          />
        ))}
      </VStack>
    </VStack>
  )
}

function ComparisonCard(props: {run: ComparisonRun; expanded: boolean; onToggle: () => void}) {
  const {run, expanded, onToggle} = props
  const counts = verdictSummary(run)
  const fromSha = run.git?.mergeBaseSha
  const toSha = run.git?.sha

  return (
    <Card padding={5}>
      <VStack gap={5}>
        <HStack align="center" gap={3} wrap="wrap">
          <IconButton
            variant="ghost"
            size="sm"
            icon={<Icon icon={expanded ? ChevronDownIcon : ChevronRightIcon} />}
            label={expanded ? 'Collapse metric details' : 'Expand metric details'}
            aria-expanded={expanded}
            onClick={onToggle}
          />
          <div {...stylex.props(styles.grow)}>
            <HStack align="center" gap={2} wrap="wrap">
              <ShaLink sha={fromSha} />
              <Text type="supporting" color="secondary" as="div">
                →
              </Text>
              <ShaLink sha={toSha} />
            </HStack>
          </div>
          {VERDICTS.filter((verdict) => counts[verdict] > 0).map((verdict) => (
            <Badge
              key={verdict}
              variant={BADGE_VARIANT[VERDICT_TONE[verdict]]}
              label={`${VERDICT_MARK[verdict]} ${counts[verdict]} ${verdict}`}
            />
          ))}
          <Text size="xsm" color="secondary" as="div">
            {run.startedAt.slice(0, 10)}
          </Text>
          {run.runner?.runId && (
            <Button
              href={ciRunUrl(run.runner.runId, run.runner.runAttempt)}
              target="_blank"
              rel="noreferrer"
              label="CI run (opens in a new tab)"
              variant="secondary"
              icon={<Icon icon={LaunchIcon} />}
            >
              Run
            </Button>
          )}
        </HStack>

        {expanded &&
          (run.scenarios ?? []).map((scenario) => (
            <VStack key={`${scenario.mode ?? scenario.kind}-${scenario.scenario}`} gap={3}>
              <Text type="label" weight="medium" as="div">
                {scenarioDisplayName(scenario.scenario)} · {scenario.mode ?? scenario.kind}
              </Text>
              <VStack gap={2}>
                {(scenario.metrics ?? []).map((metric) => (
                  <MetricRow key={metric.label} metric={metric} />
                ))}
              </VStack>
            </VStack>
          ))}
      </VStack>
    </Card>
  )
}

function ShaLink(props: {sha: string | undefined}) {
  const {sha} = props
  if (!sha) {
    return (
      <Text type="supporting" color="secondary" as="div">
        unknown
      </Text>
    )
  }
  return (
    <Text type="supporting" as="div">
      <Link href={commitUrl(sha)} isExternalLink type="inherit">
        <InlineCode>{sha.slice(0, 10)}</InlineCode>
      </Link>
    </Text>
  )
}

function MetricRow(props: {metric: ComparisonMetric}) {
  const {metric} = props
  const reference = metric.reference?.summary?.median
  const experiment = metric.experiment?.summary?.median
  const {comparison} = metric
  // A metric with no comparison (reference side missing) has nothing to judge
  const sign = (value: number) => `${value >= 0 ? '+' : ''}${formatValue(value, metric.unit)}`

  return (
    <HStack align="center" gap={3} wrap="wrap">
      <div {...stylex.props(styles.metricName)}>
        <Text type="supporting" maxLines={1} as="div">
          {metric.label}
        </Text>
      </div>
      <Text type="supporting" color="secondary" as="div">
        {reference === undefined || reference === null ? '—' : formatValue(reference, metric.unit)}
      </Text>
      <Text type="supporting" color="secondary" as="div">
        →
      </Text>
      <Text type="supporting" as="div">
        {experiment === undefined || experiment === null
          ? '—'
          : formatValue(experiment, metric.unit)}
      </Text>
      {comparison && (
        <>
          <Text type="supporting" color="secondary" as="div">
            Δ {sign(comparison.diff)} [{sign(comparison.lo)}, {sign(comparison.hi)}]
          </Text>
          <Badge
            variant={BADGE_VARIANT[VERDICT_TONE[comparison.verdict]]}
            label={`${VERDICT_MARK[comparison.verdict]} ${comparison.verdict}`}
          />
        </>
      )}
    </HStack>
  )
}

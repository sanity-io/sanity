import {Badge} from '@astryxdesign/core/Badge'
import {Button} from '@astryxdesign/core/Button'
import {Card} from '@astryxdesign/core/Card'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Link} from '@astryxdesign/core/Link'
import {Spinner} from '@astryxdesign/core/Spinner'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {media} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {ChevronUpIcon} from '@sanity/icons/ChevronUp'
import * as stylex from '@stylexjs/stylex'
import {ParentSize} from '@visx/responsive'
import {useMemo} from 'react'
import {useObservable} from 'react-rx'
import {catchError, combineLatest, map, type Observable, of} from 'rxjs'
import {useDocumentStore} from 'sanity'

import {ToneButton} from '../../ui/ToneButton'
import {BADGE_VARIANT, CARD_VARIANT, toneText} from '../../ui/tones'
import {CALIBRATION_EXPLAINER, type TrendTag} from './data'
import {type DebugSource} from './debugData'
import {commitUrl} from './links'
import {
  filterSqrlByRange,
  formatCommitDate,
  formatScore,
  formatSignedPoints,
  hostNote,
  orderedPillars,
  pillarLabelFor,
  regressedInputs,
  shapeSqrlSeries,
  SQRL_LATEST_QUERY,
  SQRL_SERIES_QUERY,
  sqrlChanges,
  type SqrlChange,
  type SqrlLatest,
  type SqrlPoint,
  type SqrlSeriesDocument,
  type SqrlState,
} from './sqrl'
import {SqrlChart} from './SqrlChart'
import {generateSqrlDebug, sqrlVariantForSource} from './sqrlDebugData'
import {useUrlState} from './useUrlState'

const styles = stylex.create({
  pillars: {
    display: 'grid',
    gap: 8,
    gridTemplateColumns: {
      default: 'repeat(2, minmax(0, 1fr))',
      [media.media1]: 'repeat(3, minmax(0, 1fr))',
      [media.media2]: 'repeat(6, minmax(0, 1fr))',
    },
  },
  summary: {
    display: 'grid',
    gap: 20,
    gridTemplateColumns: {
      default: 'minmax(0, 1fr)',
      [media.media2]: '240px minmax(0, 1fr)',
    },
  },
  score: {
    fontSize: 44,
    fontVariantNumeric: 'tabular-nums',
    fontWeight: 700,
    lineHeight: 1,
  },
  dim: {opacity: 0.7},
})

const LOADING: SqrlState = {status: 'loading'}
const CHART_HEIGHT = 120
const BREAKDOWN_ID = 'sqrl-breakdown'
const OPEN_VALUE = 'open'

type DocumentStore = ReturnType<typeof useDocumentStore>

function readyState(series: SqrlPoint[], latest: SqrlLatest | null): SqrlState {
  return {status: 'ready', series, latest, asOfMs: Date.now()}
}

function listenSqrlState(documentStore: DocumentStore): Observable<SqrlState> {
  const series$ = documentStore
    .listenQuery(SQRL_SERIES_QUERY, {}, {tag: 'metrics.sqrl.series'})
    .pipe(map((result: SqrlSeriesDocument[] | null) => shapeSqrlSeries(result)))
  const latest$ = documentStore
    .listenQuery(SQRL_LATEST_QUERY, {}, {tag: 'metrics.sqrl.latest'})
    .pipe(map((result: SqrlLatest | null | undefined) => result ?? null))
  return combineLatest([series$, latest$]).pipe(
    map(([series, latest]) => readyState(series, latest)),
    catchError((error: unknown) =>
      of<SqrlState>({
        status: 'error',
        message: error instanceof Error ? error.message : String(error),
      }),
    ),
  )
}

function debugSqrlState(source: DebugSource): SqrlState {
  const {series, latest} = generateSqrlDebug(sqrlVariantForSource(source))
  return readyState(shapeSqrlSeries(series), latest)
}

function changeTone(points: number): 'positive' | 'caution' | 'default' {
  if (points > 0) return 'positive'
  if (points < 0) return 'caution'
  return 'default'
}

function ChangeRow(props: {change: SqrlChange | null; label: string}) {
  const {change, label} = props
  if (change === null) {
    return (
      <Text type="supporting" color="secondary" as="div">
        {label}: no earlier score
      </Text>
    )
  }
  return (
    <HStack align="center" gap={2}>
      <Badge
        variant={BADGE_VARIANT[changeTone(change.points)]}
        label={formatSignedPoints(change.points)}
      />
      <Text type="supporting" color="secondary" as="div">
        {label}
      </Text>
    </HStack>
  )
}

function Headline(props: {latest: SqrlLatest; series: SqrlPoint[]; asOfMs: number}) {
  const {latest, series, asOfMs} = props
  const changes = sqrlChanges(series, latest.score, asOfMs)
  const committedMs = new Date(latest.git.committedAt).getTime()
  return (
    <VStack gap={3}>
      <div data-testid="sqrl-score" {...stylex.props(styles.score)}>
        {formatScore(latest.score)}
      </div>
      <ChangeRow change={changes.sinceThirtyDays} label="since 30 days ago" />
      <Text type="supporting" color="secondary" as="div">
        Commit{' '}
        <Link href={commitUrl(latest.git.sha)} isExternalLink type="inherit">
          {latest.git.sha.slice(0, 7)}
        </Link>
        {Number.isFinite(committedMs) ? ` · ${formatCommitDate(committedMs)}` : ''}
      </Text>
    </VStack>
  )
}

function PillarBreakdown(props: {latest: SqrlLatest}) {
  const pillars = orderedPillars(props.latest.pillars)
  return (
    <div {...stylex.props(styles.pillars)}>
      {pillars.map((pillar) => (
        <Card key={pillar.key} padding={3} data-testid={`sqrl-pillar-${pillar.key}`}>
          <VStack gap={2}>
            <Text type="supporting" color="secondary" as="div">
              {pillar.label}
            </Text>
            <Text type="large" weight="semibold" as="div">
              {formatScore(pillar.score)}
            </Text>
            <Text size="xsm" color="secondary" as="div">
              {Math.round(pillar.weight * 100)}% of score
            </Text>
          </VStack>
        </Card>
      ))}
    </div>
  )
}

function RegressedInputs(props: {latest: SqrlLatest}) {
  const {latest} = props
  const regressed = regressedInputs(latest.inputs)
  if (regressed.length === 0) {
    return (
      <Text type="supporting" color="secondary" as="div">
        No inputs are regressing.
      </Text>
    )
  }
  return (
    <Card variant={CARD_VARIANT.critical} padding={3} data-testid="sqrl-regressed-inputs">
      <VStack gap={3}>
        <Text type="supporting" weight="semibold" xstyle={toneText.critical} as="div">
          Regressed inputs ({regressed.length})
        </Text>
        <VStack gap={2}>
          {regressed.map((input) => (
            <HStack key={input.key} align="center" justify="between" gap={3}>
              <Text type="supporting" xstyle={toneText.critical} as="div">
                {input.label}{' '}
                <span {...stylex.props(styles.dim)}>· {pillarLabelFor(latest, input.pillar)}</span>
              </Text>
              <Text type="supporting" weight="semibold" xstyle={toneText.critical} as="div">
                {formatSignedPoints(input.contributionPoints)} pts
              </Text>
            </HStack>
          ))}
        </VStack>
        <Text size="xsm" color="secondary" xstyle={toneText.critical} as="div">
          Last 7 runs worse than the prior 21; points are the input&apos;s contribution against the
          reference.
        </Text>
      </VStack>
    </Card>
  )
}

function Explainer(props: {latest: SqrlLatest | null}) {
  return (
    <VStack gap={2}>
      <Text type="supporting" color="secondary" as="div">
        Higher is better. 100 is the late-June 2026 reference.
      </Text>
      <Text size="xsm" color="secondary" as="div">
        Chart: the line is the 7-commit median, faint dots are each commit alone, dashed is the 100
        reference.
      </Text>
      <Text size="xsm" color="secondary" as="div">
        {hostNote(props.latest)} {CALIBRATION_EXPLAINER}
      </Text>
    </VStack>
  )
}

function BannerHeader(props: {
  regressedCount: number
  expanded: boolean
  onToggle: () => void
  expandable: boolean
}) {
  const {regressedCount, expanded, onToggle, expandable} = props
  return (
    <HStack align="center" justify="between" gap={3}>
      <HStack align="center" gap={2}>
        <Text weight="bold" as="div">
          SQRL
        </Text>
        <Text type="supporting" color="secondary" as="div">
          Studio Quality: Reliability &amp; Latency
        </Text>
        {regressedCount > 0 && (
          <ToneButton
            tone="critical"
            pill
            aria-expanded={expanded}
            aria-controls={BREAKDOWN_ID}
            data-testid="sqrl-regressed-badge"
            onClick={expanded ? undefined : onToggle}
          >
            {`${regressedCount} regressed`}
          </ToneButton>
        )}
      </HStack>
      {expandable && (
        <Button
          variant="ghost"
          size="sm"
          icon={<Icon icon={expanded ? ChevronUpIcon : ChevronDownIcon} />}
          label={expanded ? 'Hide breakdown' : 'Show breakdown'}
          aria-expanded={expanded}
          aria-controls={BREAKDOWN_ID}
          data-testid="sqrl-breakdown-toggle"
          onClick={onToggle}
        />
      )}
    </HStack>
  )
}

function Summary(props: {
  series: SqrlPoint[]
  latest: SqrlLatest
  asOfMs: number
  rangeDays: number | null
  tags: TrendTag[]
}) {
  const {series, latest, asOfMs, rangeDays, tags} = props
  const visibleSeries = filterSqrlByRange(series, rangeDays, asOfMs)
  return (
    <div {...stylex.props(styles.summary)}>
      <Headline latest={latest} series={series} asOfMs={asOfMs} />
      {visibleSeries.length === 0 ? (
        <Text type="supporting" color="secondary" as="div">
          No SQRL scores in this range. Try a longer range.
        </Text>
      ) : (
        <ParentSize debounceTime={50} style={{height: CHART_HEIGHT}}>
          {({width}) => (
            <SqrlChart points={visibleSeries} tags={tags} width={width} height={CHART_HEIGHT} />
          )}
        </ParentSize>
      )}
    </div>
  )
}

export function SqrlBanner(props: {
  source: 'live' | DebugSource
  rangeDays: number | null
  tags: TrendTag[]
}) {
  const {source, rangeDays, tags} = props
  const documentStore = useDocumentStore()
  const [openParam, setOpenParam] = useUrlState('sqrl', '')
  const expanded = openParam === OPEN_VALUE
  const collapsed = openParam !== OPEN_VALUE
  const toggle = () => setOpenParam(expanded ? '' : OPEN_VALUE)
  const state$ = useMemo(
    () => (source === 'live' ? listenSqrlState(documentStore) : of(debugSqrlState(source))),
    [documentStore, source],
  )
  const state = useObservable(state$, LOADING)
  const latest = state.status === 'ready' ? state.latest : null
  const regressedCount = regressedInputs(latest?.inputs).length

  return (
    <Card padding={3} data-testid="sqrl-banner">
      <VStack gap={3}>
        <BannerHeader
          regressedCount={regressedCount}
          expanded={expanded}
          onToggle={toggle}
          expandable={latest !== null}
        />
        {state.status === 'loading' && (
          <HStack align="center" justify="center" padding={5}>
            <Spinner shade="subtle" />
          </HStack>
        )}
        {state.status === 'error' && (
          <Card variant={CARD_VARIANT.critical} padding={3}>
            <Text type="supporting" xstyle={toneText.critical} as="div">
              Couldn&apos;t load SQRL scores: {state.message}. Reload the page to try again.
            </Text>
          </Card>
        )}
        {state.status === 'ready' && latest === null && (
          <>
            <Card variant={CARD_VARIANT.transparent} padding={5} data-testid="sqrl-empty">
              <Text type="supporting" color="secondary" as="div">
                No SQRL scores yet. CI scores every main commit the nightly benchmark measures; the
                first score appears here once that run lands.
              </Text>
            </Card>
            <Explainer latest={null} />
          </>
        )}
        {state.status === 'ready' && latest && (
          <>
            <Summary
              series={state.series}
              latest={latest}
              asOfMs={state.asOfMs}
              rangeDays={rangeDays}
              tags={tags}
            />
            <div id={BREAKDOWN_ID} hidden={collapsed}>
              <VStack gap={5}>
                <PillarBreakdown latest={latest} />
                <RegressedInputs latest={latest} />
                <Explainer latest={latest} />
              </VStack>
            </div>
          </>
        )}
      </VStack>
    </Card>
  )
}

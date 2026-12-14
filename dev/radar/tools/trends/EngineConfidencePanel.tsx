import {Badge} from '@astryxdesign/core/Badge'
import {Card} from '@astryxdesign/core/Card'
import {Grid} from '@astryxdesign/core/Grid'
import {HStack} from '@astryxdesign/core/HStack'
import {Spinner} from '@astryxdesign/core/Spinner'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {CATALOGUE_SUITE_IDS, type CatalogueSuiteStatus} from '@repo/utils/engine-confidence'
import {type ReactNode} from 'react'

import {BADGE_VARIANT, CARD_VARIANT, type Tone} from '../../ui/tones'
import {type TrendSeries, type TrendTag} from './data'
import {
  type CatalogueGridRow,
  catalogueGrid,
  type EngineConfidenceDetail,
  type EngineConfidenceRunSummary,
  ENGINE_SCORE_KEY,
  ENGINE_STUDIO_SCORE_KEY,
  worstFiles,
} from './engineConfidence'
import {WeeklyCard, type WeeklyVariant} from './WeeklyBars'

const SHARE_VARIANT: WeeklyVariant = {
  kind: 'share',
  fill: {label: 'Caught', color: 'var(--sanity-color-badge-positive-dot)'},
  remainder: {label: 'Missed', color: 'var(--sanity-color-surface-default-icon)'},
}

const STATUS_PRESENTATION: Record<
  CatalogueSuiteStatus,
  {label: string; tone: Extract<Tone, 'positive' | 'critical' | 'default'>}
> = {
  'caught': {label: 'caught', tone: 'positive'},
  'missed': {label: 'missed', tone: 'critical'},
  'not-applicable': {label: 'n/a', tone: 'default'},
  'not-run': {label: 'not run', tone: 'default'},
}

const NUMBER_FORMAT = new Intl.NumberFormat('en-US')

function percentLabel(ratio: number | null | undefined): string {
  return typeof ratio === 'number' ? `${(ratio * 100).toFixed(1)}%` : 'not measured'
}

function seriesFor(series: TrendSeries[], key: string): TrendSeries | undefined {
  return series.find((entry) => entry.key === key)
}

function hasPoints(series: TrendSeries | undefined): series is TrendSeries {
  return series !== undefined && series.lines.some((line) => line.points.length > 0)
}

function NotMeasuredCard(props: {title: string; reason: string}) {
  return (
    <Card padding={3} variant={CARD_VARIANT.transparent} data-testid="engine-not-measured">
      <VStack gap={3}>
        <Text type="label" as="div">
          {props.title}
        </Text>
        <Text type="supporting" color="secondary" as="div">
          Not measured: {props.reason}
        </Text>
      </VStack>
    </Card>
  )
}

function LatestWeekSummary(props: {run: EngineConfidenceRunSummary}) {
  const {run} = props
  const {score, studioScore, knownBugs} = run
  const targets = score.targets ?? []
  return (
    <Card padding={3} data-testid="engine-latest-week">
      <VStack gap={3}>
        <HStack align="center" gap={2} wrap="wrap">
          <Text type="label" as="div">
            Latest week {run.isoWeek}
          </Text>
          <Badge variant="info" label={`config v${run.config.version}`} />
        </HStack>
        <Text type="supporting" as="div">
          Total engine {percentLabel(score.ratio)}
        </Text>
        <Text type="supporting" as="div">
          Core Studio engine {percentLabel(studioScore?.ratio)}
        </Text>
        {score.status === 'not-measured' && (
          <Text type="supporting" color="secondary" as="div">
            Not measured: {score.reason ?? 'no reason recorded'}
          </Text>
        )}
        {score.counts ? (
          <Text type="supporting" color="secondary" data-testid="engine-mutant-exclusions" as="div">
            Mutants left out of the score: {NUMBER_FORMAT.format(score.counts.ignored)} ignored by
            rule, {NUMBER_FORMAT.format(score.counts.excluded)} excluded after review
          </Text>
        ) : null}
        <Text type="supporting" color="secondary" data-testid="engine-known-bugs" as="div">
          Known bugs caught:{' '}
          {knownBugs.status === 'measured'
            ? `${knownBugs.caughtEntries} of ${knownBugs.activeEntries}`
            : (knownBugs.reason ?? 'not measured')}{' '}
          (not part of the score)
        </Text>
        {targets.length > 0 && (
          <VStack gap={2}>
            <Text size="xsm" weight="medium" color="secondary" as="div">
              Stryker
            </Text>
            {targets.map((target) => (
              <Text type="supporting" color="secondary" key={target.target} as="div">
                {target.target}: {target.mode}
                {target.mode === 'incremental'
                  ? `, ${NUMBER_FORMAT.format(target.reusedMutants)} mutants reused`
                  : ''}
              </Text>
            ))}
          </VStack>
        )}
      </VStack>
    </Card>
  )
}

function CellText(props: {align?: 'left' | 'right'; children: ReactNode}) {
  return (
    <td style={{padding: '6px 8px', textAlign: props.align ?? 'left', whiteSpace: 'nowrap'}}>
      {props.children}
    </td>
  )
}

function HeaderText(props: {align?: 'left' | 'right'; children: ReactNode}) {
  return (
    <th style={{padding: '6px 8px', textAlign: props.align ?? 'left', fontWeight: 'normal'}}>
      <Text size="xsm" color="secondary" as="div">
        {props.children}
      </Text>
    </th>
  )
}

function NumberCell(props: {children: ReactNode}) {
  return (
    <CellText align="right">
      <Text type="supporting" as="div">
        {props.children}
      </Text>
    </CellText>
  )
}

const ROW_BORDER = {borderTop: '1px solid var(--sanity-color-surface-default-border)'}

function WorstFilesTable(props: {detail: EngineConfidenceDetail}) {
  const files = worstFiles(props.detail)
  if (files.length === 0) {
    return (
      <Text type="supporting" color="secondary" as="div">
        The latest week recorded no per-file results.
      </Text>
    )
  }
  return (
    <Card padding={0} style={{overflow: 'auto'}}>
      <table style={{width: '100%', borderCollapse: 'collapse'}} data-testid="engine-worst-files">
        <thead>
          <tr>
            <HeaderText>File</HeaderText>
            <HeaderText align="right">Killed + timeout</HeaderText>
            <HeaderText align="right">Survived</HeaderText>
            <HeaderText align="right">No coverage</HeaderText>
            <HeaderText align="right">Ignored by rule</HeaderText>
            <HeaderText align="right">Excluded after review</HeaderText>
            <HeaderText align="right">Score</HeaderText>
          </tr>
        </thead>
        <tbody>
          {files.map((file) => (
            <tr key={file.path} style={ROW_BORDER}>
              <td style={{padding: '6px 8px'}}>
                <HStack align="center" gap={2}>
                  <Badge variant="neutral" label={file.target} />
                  <Text type="supporting" as="div">
                    {file.path.replace(/^packages\//, '')}
                  </Text>
                </HStack>
              </td>
              <NumberCell>{file.counts.killed + file.counts.timeout}</NumberCell>
              <NumberCell>{file.counts.survived}</NumberCell>
              <NumberCell>{file.counts.noCoverage}</NumberCell>
              <NumberCell>{file.counts.ignored}</NumberCell>
              <NumberCell>{file.counts.excluded}</NumberCell>
              <NumberCell>{percentLabel(file.score)}</NumberCell>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}

function CatalogueRowTitle(props: {row: CatalogueGridRow}) {
  const {row} = props
  return (
    <HStack align="center" gap={2}>
      <Badge variant={row.severity === 'S1' ? 'error' : 'warning'} label={row.severity} />
      <Text type="label" as="div">
        {row.id}
      </Text>
      {row.sourceUrl ? (
        <a
          href={row.sourceUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`${row.id} ${row.title} (opens in a new tab)`}
        >
          <Text type="supporting" as="div">
            {row.title}
          </Text>
        </a>
      ) : (
        <Text type="supporting" as="div">
          {row.title}
        </Text>
      )}
    </HStack>
  )
}

function CatalogueTable(props: {detail: EngineConfidenceDetail}) {
  const grid = catalogueGrid(props.detail)
  if (grid.rows.length === 0) {
    return (
      <Text type="supporting" color="secondary" as="div">
        The latest week recorded no catalogue results.
      </Text>
    )
  }
  return (
    <Card padding={0} style={{overflow: 'auto'}}>
      <table style={{width: '100%', borderCollapse: 'collapse'}} data-testid="engine-catalogue">
        <thead>
          <tr>
            <HeaderText>Known bug</HeaderText>
            {CATALOGUE_SUITE_IDS.map((suite) => (
              <HeaderText key={suite}>{suite}</HeaderText>
            ))}
          </tr>
        </thead>
        <tbody>
          {grid.rows.map((row) => (
            <tr key={row.id} style={ROW_BORDER} data-testid={`engine-catalogue-${row.id}`}>
              <td style={{padding: '6px 8px'}}>
                <CatalogueRowTitle row={row} />
              </td>
              {row.cells.map((cell) => {
                const presentation = STATUS_PRESENTATION[cell.status]
                return (
                  <CellText key={cell.suite}>
                    <span
                      data-status={cell.status}
                      aria-label={`${row.id} ${cell.suite}: ${presentation.label}`}
                    >
                      <Badge
                        variant={BADGE_VARIANT[presentation.tone]}
                        label={presentation.label}
                      />
                    </span>
                  </CellText>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}

function SectionHeader(props: {title: string; note: string}) {
  return (
    <HStack align="center" gap={2}>
      <Text type="supporting" weight="semibold" as="div">
        {props.title}
      </Text>
      <Text type="supporting" color="secondary" as="div">
        {props.note}
      </Text>
    </HStack>
  )
}

/** `runs` are already narrowed to the page's range; `detail` is the newest run's per-file and per-entry results. */
export function EngineConfidencePanel(props: {
  runs: EngineConfidenceRunSummary[]
  series: TrendSeries[]
  detail: EngineConfidenceDetail | null
  loading: boolean
  error: string | null
  tags: TrendTag[]
  cardId: (seriesKey: string) => string
  focusedKey: string | null
}) {
  const {runs, series, detail, loading, error, tags, cardId, focusedKey} = props
  const latest = runs.at(-1)

  if (error) {
    return (
      <Card variant={CARD_VARIANT.critical} padding={3}>
        <Text type="supporting" as="div">
          Couldn&apos;t load engine confidence runs: {error}.
        </Text>
      </Card>
    )
  }
  if (loading) {
    return (
      <HStack align="center" justify="center" padding={6}>
        <Spinner shade="subtle" />
      </HStack>
    )
  }
  if (latest === undefined) {
    return (
      <Card variant={CARD_VARIANT.transparent} padding={5}>
        <Text type="supporting" color="secondary" as="div">
          No engine confidence runs in this range. The score is computed once a week from main; try
          a longer range, or use <code>?source=demo</code> to see the tab with sample data.
        </Text>
      </Card>
    )
  }

  const scoreSeries = seriesFor(series, ENGINE_SCORE_KEY)
  const studioSeries = seriesFor(series, ENGINE_STUDIO_SCORE_KEY)
  return (
    <VStack gap={6} paddingBlockStart={3}>
      <VStack gap={5}>
        <Grid columns={2} gap={3}>
          {hasPoints(scoreSeries) ? (
            <WeeklyCard
              title="Total engine confidence"
              description={scoreSeries.description}
              series={scoreSeries}
              variant={SHARE_VARIANT}
              goal="higher"
              tags={tags}
              breaks={scoreSeries.breaks}
              domId={cardId(scoreSeries.key)}
              focused={focusedKey === scoreSeries.key}
            />
          ) : (
            <NotMeasuredCard
              title="Total engine confidence"
              reason={latest.score.reason ?? 'no run in this range measured it'}
            />
          )}
          {hasPoints(studioSeries) ? (
            <WeeklyCard
              title="Core Studio engine confidence"
              description={studioSeries.description}
              series={studioSeries}
              variant={SHARE_VARIANT}
              goal="higher"
              tags={tags}
              breaks={studioSeries.breaks}
              domId={cardId(studioSeries.key)}
              focused={focusedKey === studioSeries.key}
            />
          ) : (
            <NotMeasuredCard
              title="Core Studio engine confidence"
              reason={latest.studioScore?.reason ?? 'no run in this range measured it'}
            />
          )}
          <LatestWeekSummary run={latest} />
        </Grid>
      </VStack>
      {detail && (
        <>
          <VStack gap={3}>
            <SectionHeader
              title="Missed bugs by file"
              note={`top 10 by planted bugs no test caught, week ${detail.isoWeek}`}
            />
            <WorstFilesTable detail={detail} />
          </VStack>
          <VStack gap={3}>
            <SectionHeader
              title="Known bug catalogue"
              note={`which suite catches each entry, week ${detail.isoWeek} (not part of the score)`}
            />
            <CatalogueTable detail={detail} />
          </VStack>
        </>
      )}
    </VStack>
  )
}

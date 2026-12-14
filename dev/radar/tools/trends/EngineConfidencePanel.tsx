import {CATALOGUE_SUITE_IDS, type CatalogueSuiteStatus} from '@repo/utils/engine-confidence'
import {type ReactNode} from 'react'
import {Badge, Box, Flex, Grid, Spinner, Text, VStack} from '@sanity/ui'

import {badgeTone} from '../../ui/tones'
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
  fill: {label: 'Caught', color: 'var(--card-badge-positive-dot-color, #1baf7a)'},
  remainder: {label: 'Missed', color: 'var(--card-muted-fg-color, #727892)'},
}

const STATUS_PRESENTATION: Record<
  CatalogueSuiteStatus,
  {label: string; tone: 'positive' | 'critical' | 'default'}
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
    <Box
      border
      padding={3}
      radius={2}
      className="sanity-tone-transparent"
      data-testid="engine-not-measured"
    >
      <VStack gap={3}>
        <Text size={1} weight="medium" as="div" trim={true}>
          {props.title}
        </Text>
        <Text size={1} muted as="div" trim={true}>
          Not measured: {props.reason}
        </Text>
      </VStack>
    </Box>
  )
}

function LatestWeekSummary(props: {run: EngineConfidenceRunSummary}) {
  const {run} = props
  const {score, studioScore, knownBugs} = run
  const targets = score.targets ?? []
  return (
    <Box border padding={3} radius={2} data-testid="engine-latest-week" tone="default">
      <VStack gap={3}>
        <Flex alignItems="center" gap={2} flexWrap="wrap">
          <Text size={1} weight="medium" as="div" trim={true}>
            Latest week {run.isoWeek}
          </Text>
          <Badge density="compact" className="sanity-badge-primary">
            config v{run.config.version}
          </Badge>
        </Flex>
        <Text size={1} as="div" trim={true}>
          Total engine {percentLabel(score.ratio)}
        </Text>
        <Text size={1} as="div" trim={true}>
          Core Studio engine {percentLabel(studioScore?.ratio)}
        </Text>
        {score.status === 'not-measured' && (
          <Text size={1} muted as="div" trim={true}>
            Not measured: {score.reason ?? 'no reason recorded'}
          </Text>
        )}
        {score.counts ? (
          <Text size={1} muted data-testid="engine-mutant-exclusions" as="div" trim={true}>
            Mutants left out of the score: {NUMBER_FORMAT.format(score.counts.ignored)} ignored by
            rule, {NUMBER_FORMAT.format(score.counts.excluded)} excluded after review
          </Text>
        ) : null}
        <Text size={1} muted data-testid="engine-known-bugs" as="div" trim={true}>
          Known bugs caught:{' '}
          {knownBugs.status === 'measured'
            ? `${knownBugs.caughtEntries} of ${knownBugs.activeEntries}`
            : (knownBugs.reason ?? 'not measured')}{' '}
          (not part of the score)
        </Text>
        {targets.length > 0 && (
          <VStack gap={2}>
            <Text size={0} muted weight="medium" as="div" trim={true}>
              Stryker
            </Text>
            {targets.map((target) => (
              <Text key={target.target} size={1} muted as="div" trim={true}>
                {target.target}: {target.mode}
                {target.mode === 'incremental'
                  ? `, ${NUMBER_FORMAT.format(target.reusedMutants)} mutants reused`
                  : ''}
              </Text>
            ))}
          </VStack>
        )}
      </VStack>
    </Box>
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
      <Text size={0} muted as="div" trim={true}>
        {props.children}
      </Text>
    </th>
  )
}

function NumberCell(props: {children: ReactNode}) {
  return (
    <CellText align="right">
      <Text size={1} as="div" trim={true}>
        {props.children}
      </Text>
    </CellText>
  )
}

const ROW_BORDER = {borderTop: '1px solid var(--card-border-color)'}

function WorstFilesTable(props: {detail: EngineConfidenceDetail}) {
  const files = worstFiles(props.detail)
  if (files.length === 0) {
    return (
      <Text size={1} muted as="div" trim={true}>
        The latest week recorded no per-file results.
      </Text>
    )
  }
  return (
    <Box border radius={2} overflow="auto" tone="default">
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
                <Flex alignItems="center" gap={2}>
                  <Badge density="compact">{file.target}</Badge>
                  <Text size={1} as="div" trim={true}>
                    {file.path.replace(/^packages\//, '')}
                  </Text>
                </Flex>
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
    </Box>
  )
}

function CatalogueRowTitle(props: {row: CatalogueGridRow}) {
  const {row} = props
  return (
    <Flex alignItems="center" gap={2}>
      <Badge density="compact" {...badgeTone(row.severity === 'S1' ? 'critical' : 'caution')}>
        {row.severity}
      </Badge>
      <Text size={1} weight="medium" as="div" trim={true}>
        {row.id}
      </Text>
      {row.sourceUrl ? (
        <a
          href={row.sourceUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`${row.id} ${row.title} (opens in a new tab)`}
        >
          <Text size={1} as="div" trim={true}>
            {row.title}
          </Text>
        </a>
      ) : (
        <Text size={1} as="div" trim={true}>
          {row.title}
        </Text>
      )}
    </Flex>
  )
}

function CatalogueTable(props: {detail: EngineConfidenceDetail}) {
  const grid = catalogueGrid(props.detail)
  if (grid.rows.length === 0) {
    return (
      <Text size={1} muted as="div" trim={true}>
        The latest week recorded no catalogue results.
      </Text>
    )
  }
  return (
    <Box border radius={2} overflow="auto" tone="default">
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
                    <Badge
                      density="compact"
                      {...badgeTone(presentation.tone)}
                      data-status={cell.status}
                      aria-label={`${row.id} ${cell.suite}: ${presentation.label}`}
                    >
                      {presentation.label}
                    </Badge>
                  </CellText>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </Box>
  )
}

function SectionHeader(props: {title: string; note: string}) {
  return (
    <Flex alignItems="baseline" gap={2}>
      <Text size={1} weight="semibold" as="div" trim={true}>
        {props.title}
      </Text>
      <Text size={1} muted as="div" trim={true}>
        {props.note}
      </Text>
    </Flex>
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
      <Box tone="critical" border padding={3} radius={2}>
        <Text size={1} as="div" trim={true} tone="critical">
          Couldn&apos;t load engine confidence runs: {error}.
        </Text>
      </Box>
    )
  }
  if (loading) {
    return (
      <Flex alignItems="center" justifyContent="center" padding={6}>
        <Spinner
          style={{
            color: 'var(--sui-foreground-low)',
          }}
        />
      </Flex>
    )
  }
  if (latest === undefined) {
    return (
      <Box className="sanity-tone-transparent" border padding={4} radius={2}>
        <Text size={1} muted as="div" trim={true}>
          No engine confidence runs in this range. The score is computed once a week from main; try
          a longer range, or use <code>?source=demo</code> to see the tab with sample data.
        </Text>
      </Box>
    )
  }

  const scoreSeries = seriesFor(series, ENGINE_SCORE_KEY)
  const studioSeries = seriesFor(series, ENGINE_STUDIO_SCORE_KEY)
  return (
    <Flex gap={6} paddingTop={3} flexDirection="column">
      <VStack gap={4}>
        <Grid
          gridTemplateColumns={['repeat(1, minmax(0, 1fr))', 'repeat(2, minmax(0, 1fr))']}
          gap={3}
        >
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
    </Flex>
  )
}

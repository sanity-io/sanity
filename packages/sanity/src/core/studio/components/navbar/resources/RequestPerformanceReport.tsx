/* oxlint-disable i18next/no-literal-string, @sanity/i18n/no-attribute-string-literals, @sanity/i18n/no-attribute-template-literals -- Diagnostics uses fixed English terminology so support and users see the same technical labels. */
import {Heading} from '@astryxdesign/core/Heading'
import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {
  type CSSProperties,
  memo,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useCallback,
  useMemo,
  useState,
} from 'react'

import {Button} from '../../../../../ui-components/button/Button'
import {StudioCard} from '../../../../astryx'
import {
  type RequestPerformanceEntry,
  type RequestPerformanceSnapshot,
} from '../../../diagnostics/requestPerformance'
import {layoutStyles} from '../layoutStyles'

const CHART_WIDTH = 800
const CHART_HEIGHT = 240
const CHART_PADDING = {bottom: 28, left: 72, right: 12, top: 18}

type MarkerShape = 'circle' | 'cross' | 'diamond' | 'square' | 'triangle' | 'triangle-down'

interface SeriesStyle {
  color: string
  marker: MarkerShape
}

const QUERY_STYLE: SeriesStyle = {
  color: 'var(--card-muted-fg-color)',
  marker: 'circle',
}
const BUCKET_STYLES: Record<string, SeriesStyle> = {
  actions: {color: 'var(--sanity-color-badge-primary-dot)', marker: 'diamond'},
  doc: {color: 'var(--sanity-color-badge-positive-dot)', marker: 'square'},
  history: {color: 'var(--sanity-color-badge-caution-dot)', marker: 'triangle'},
  mutate: {color: 'var(--sanity-color-badge-suggest-dot)', marker: 'cross'},
  query: QUERY_STYLE,
}
const FALLBACK_STYLES: SeriesStyle[] = [
  {color: 'var(--sanity-color-badge-critical-dot)', marker: 'triangle-down'},
  {color: 'var(--sanity-color-badge-positive-dot)', marker: 'square'},
  {color: 'var(--sanity-color-badge-caution-dot)', marker: 'triangle'},
  {color: 'var(--sanity-color-badge-suggest-dot)', marker: 'cross'},
  {color: 'var(--sanity-color-badge-primary-dot)', marker: 'diamond'},
]

const styles = stylex.create({
  chartContainer: {
    position: 'relative',
  },
  tooltipPositioner: {
    pointerEvents: 'none',
    position: 'absolute',
    width: '220px',
    zIndex: 1,
  },
  table: {
    borderCollapse: 'collapse',
    tableLayout: 'fixed',
    width: '100%',
  },
  row: {
    opacity: 1,
    transitionDuration: '120ms',
    transitionProperty: 'opacity',
    transitionTimingFunction: 'ease-out',
  },
  rowMuted: {
    opacity: 0.4,
  },
  cell: {
    paddingBlock: '4px',
    paddingInline: '8px',
  },
  cellFirst: {
    paddingInlineStart: 0,
    textAlign: 'left',
    width: '36%',
  },
  cellNumeric: {
    fontVariantNumeric: 'tabular-nums',
    textAlign: 'right',
  },
  cellLast: {
    paddingInlineEnd: 0,
  },
  seriesButton: {
    alignItems: 'center',
    backgroundColor: 'transparent',
    backgroundImage: 'none',
    borderWidth: 0,
    color: 'inherit',
    cursor: 'pointer',
    display: 'flex',
    font: 'inherit',
    gap: '8px',
    margin: '-4px',
    outlineColor: {
      'default': null,
      ':focus-visible': 'var(--card-focus-ring-color)',
    },
    outlineOffset: {
      'default': null,
      ':focus-visible': '1px',
    },
    outlineStyle: {
      'default': null,
      ':focus-visible': 'solid',
    },
    outlineWidth: {
      'default': null,
      ':focus-visible': '2px',
    },
    padding: '4px',
  },
  seriesMarker: {
    flex: 'none',
    height: '12px',
    width: '12px',
  },
})

/** A cell of the summary table: the first column is the series, the others are numbers. */
function Cell({
  as: Element,
  children,
  column,
  columnCount,
}: {
  as: 'td' | 'th'
  children: ReactNode
  column: number
  columnCount: number
}) {
  return (
    <Element
      {...stylex.props(
        styles.cell,
        column === 0 ? styles.cellFirst : styles.cellNumeric,
        column === columnCount - 1 && styles.cellLast,
      )}
      scope={Element === 'th' ? 'col' : undefined}
    >
      {children}
    </Element>
  )
}

function HeaderCell({children, column}: {children: ReactNode; column: number}) {
  return (
    <Cell as="th" column={column} columnCount={SUMMARY_COLUMNS}>
      <Text as="div" color="secondary" hasCapsize type="label" weight="semibold">
        {children}
      </Text>
    </Cell>
  )
}

function ValueCell({children, column}: {children: ReactNode; column: number}) {
  return (
    <Cell as="td" column={column} columnCount={SUMMARY_COLUMNS}>
      <Text as="div" color="primary" hasCapsize type="supporting">
        {children}
      </Text>
    </Cell>
  )
}

const SUMMARY_COLUMNS = 5

interface BucketSummary {
  bucket: string
  count: number
  maxMs: number
  medianMs: number
  p95Ms: number
  style: SeriesStyle
}

interface ChartPoint {
  entry: RequestPerformanceEntry
  style: SeriesStyle
  x: number
  y: number
}

interface ChartData {
  endLabel: string
  endMs: number
  maxDurationMs: number
  points: ChartPoint[]
  startLabel: string
  startMs: number
}

interface TimeRange {
  end: number
  start: number
}

interface DragSelection {
  currentX: number
  pointerId: number
  startX: number
}

interface RequestPerformanceReportProps {
  diagnosticsCompletedAt?: string
  diagnosticsStartedAt?: string
  history: RequestPerformanceSnapshot
  useUtc?: boolean
}

/** @internal */
export function RequestPerformanceReport({
  diagnosticsCompletedAt,
  diagnosticsStartedAt,
  history,
  useUtc = true,
}: RequestPerformanceReportProps) {
  const [selectedBucket, setSelectedBucket] = useState<string>()
  const [timeRange, setTimeRange] = useState<TimeRange>()
  const reportEntries = useMemo(
    () =>
      excludeEntriesStartedDuringDiagnostics(
        history.entries,
        diagnosticsStartedAt,
        diagnosticsCompletedAt,
      ),
    [diagnosticsCompletedAt, diagnosticsStartedAt, history.entries],
  )
  const excludedEntryCount = history.entries.length - reportEntries.length
  const reportTotalRequests = history.sessionSummary.totalRequests
  const seriesStyles = useMemo(
    () =>
      createSeriesStyles(
        reportEntries,
        history.sessionSummary.buckets.map(({bucket}) => bucket),
      ),
    [history.sessionSummary.buckets, reportEntries],
  )
  const visibleEntries = useMemo(
    () => filterEntriesByTime(reportEntries, timeRange),
    [reportEntries, timeRange],
  )
  const visibleSummaries = useMemo(
    () => summarizeBuckets(visibleEntries, seriesStyles),
    [seriesStyles, visibleEntries],
  )
  const sessionSummaries = useMemo(
    () =>
      history.sessionSummary.buckets.map((summary) => ({
        ...summary,
        style: seriesStyles.get(summary.bucket) ?? QUERY_STYLE,
      })),
    [history.sessionSummary.buckets, seriesStyles],
  )
  const summaries = timeRange ? visibleSummaries : sessionSummaries
  const chart = useMemo(
    () => createChartData(visibleEntries, seriesStyles, timeRange, useUtc),
    [seriesStyles, timeRange, useUtc, visibleEntries],
  )
  const abortedCount = visibleEntries.filter(({status}) => status === 'aborted').length
  const chartPointCount = selectedBucket
    ? chart.points.filter(({entry}) => entry.bucket === selectedBucket).length
    : chart.points.length

  const handleBucketClick = useCallback((bucket: string) => {
    setSelectedBucket((current) => (current === bucket ? undefined : bucket))
  }, [])

  const handleTimeRangeSelect = useCallback(
    (nextRange: TimeRange) => {
      const entriesInRange = filterEntriesByTime(reportEntries, nextRange)
      if (entriesInRange.length === 0) return

      setTimeRange(nextRange)
      setSelectedBucket((current) =>
        current && entriesInRange.some(({bucket}) => bucket === current) ? current : undefined,
      )
    },
    [reportEntries],
  )

  const handleTimeRangeReset = useCallback(() => setTimeRange(undefined), [])

  return (
    <VStack gap={2} xstyle={layoutStyles.shrinkable}>
      <HStack align="center" gap={3} justify="between" wrap="wrap" xstyle={layoutStyles.shrinkable}>
        <Heading hasCapsize level={2} weight="semibold" xstyle={layoutStyles.heading1}>
          Recent request timings
        </Heading>
        <Text as="div" hasCapsize type="supporting">
          {visibleEntries.length.toLocaleString()} recent samples ·{' '}
          {reportTotalRequests.toLocaleString()} session requests
        </Text>
      </HStack>

      <StudioCard border data-testid="diagnostics-request-history" padding={4} radius={2}>
        {reportEntries.length === 0 ? (
          <Text as="div" hasCapsize type="supporting">
            {excludedEntryCount > 0
              ? 'No session requests outside this diagnostics run are available to plot.'
              : 'No data API requests have been observed for this workspace target in this browser session.'}
          </Text>
        ) : (
          <VStack gap={5} xstyle={layoutStyles.shrinkable}>
            <InteractiveChart
              ariaLabel={`Scatter plot of ${chartPointCount} session request timings`}
              chart={chart}
              key={`${chart.startMs}-${chart.endMs}`}
              onTimeRangeSelect={handleTimeRangeSelect}
              selectedBucket={selectedBucket}
              useUtc={useUtc}
            />

            <HStack
              align="center"
              gap={3}
              justify="between"
              wrap="wrap"
              xstyle={layoutStyles.shrinkable}
            >
              <Text as="div" hasCapsize type="supporting">
                {timeRange
                  ? `${formatTime(timeRange.start, useUtc)} to ${formatTime(timeRange.end, useUtc)}`
                  : 'Drag across the chart to focus on a time range.'}
              </Text>
              {timeRange ? (
                <Button mode="ghost" onClick={handleTimeRangeReset} text="Reset time range" />
              ) : null}
            </HStack>

            <VStack gap={2} xstyle={layoutStyles.shrinkable}>
              <Text as="div" color="secondary" hasCapsize type="label" weight="semibold">
                {timeRange
                  ? 'Selected range summary'
                  : 'Full session summary (estimated percentiles)'}
              </Text>
              <table {...stylex.props(styles.table)}>
                <thead>
                  <tr>
                    <HeaderCell column={0}>Series</HeaderCell>
                    <HeaderCell column={1}>n</HeaderCell>
                    <HeaderCell column={2}>Median</HeaderCell>
                    <HeaderCell column={3}>p95</HeaderCell>
                    <HeaderCell column={4}>Max</HeaderCell>
                  </tr>
                </thead>
                <tbody>
                  {summaries.map((summary) => {
                    const muted = Boolean(selectedBucket && selectedBucket !== summary.bucket)
                    return (
                      <tr
                        data-muted={muted}
                        key={summary.bucket}
                        {...stylex.props(styles.row, muted && styles.rowMuted)}
                      >
                        <Cell as="td" column={0} columnCount={SUMMARY_COLUMNS}>
                          <button
                            aria-pressed={selectedBucket === summary.bucket}
                            onClick={() => handleBucketClick(summary.bucket)}
                            type="button"
                            {...stylex.props(styles.seriesButton)}
                          >
                            <svg
                              aria-hidden="true"
                              viewBox="-6 -6 12 12"
                              {...stylex.props(styles.seriesMarker)}
                            >
                              <g fill={summary.style.color} stroke="none">
                                <PointMarker shape={summary.style.marker} />
                              </g>
                            </svg>
                            <Text as="span" hasCapsize type="label" weight="semibold">
                              {summary.bucket}
                            </Text>
                          </button>
                        </Cell>
                        <ValueCell column={1}>{summary.count.toLocaleString()}</ValueCell>
                        <ValueCell column={2}>{formatMilliseconds(summary.medianMs)}</ValueCell>
                        <ValueCell column={3}>{formatMilliseconds(summary.p95Ms)}</ValueCell>
                        <ValueCell column={4}>{formatMilliseconds(summary.maxMs)}</ValueCell>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </VStack>

            {abortedCount > 0 ? (
              <Text as="div" hasCapsize type="supporting">
                {abortedCount.toLocaleString()} aborted{' '}
                {abortedCount === 1 ? 'sample is' : 'samples are'} included in copied output but
                excluded from summary statistics.
              </Text>
            ) : null}

            {history.truncated ? (
              <Text as="div" hasCapsize type="supporting">
                Older samples have been omitted because the session limit was reached.
              </Text>
            ) : null}
          </VStack>
        )}
      </StudioCard>
    </VStack>
  )
}

const ChartPoints = memo(function ChartPoints({
  onPointEnter,
  onPointLeave,
  points,
  selectedBucket,
  useUtc,
}: {
  onPointEnter: (point: ChartPoint) => void
  onPointLeave: () => void
  points: ChartPoint[]
  selectedBucket: string | undefined
  useUtc: boolean
}) {
  return points.map((point, index) => {
    const {entry, style, x, y} = point
    if (selectedBucket && entry.bucket !== selectedBucket) return null

    return (
      <g
        aria-label={formatPointLabel(entry, useUtc)}
        data-marker={style.marker}
        data-testid="diagnostics-request-history-point"
        fill={style.color}
        key={`${entry.startedAt}-${entry.bucket}-${index}`}
        onBlur={onPointLeave}
        onFocus={() => onPointEnter(point)}
        onPointerEnter={() => onPointEnter(point)}
        onPointerLeave={onPointLeave}
        opacity={entry.status === 'error' ? 1 : 0.52}
        stroke={entry.status === 'error' ? 'var(--sanity-color-badge-critical-fg)' : 'none'}
        strokeWidth={entry.status === 'error' ? 2 : 0}
        tabIndex={0}
        transform={`translate(${x} ${y})`}
      >
        <circle fill="transparent" r={8} stroke="none" />
        <PointMarker shape={style.marker} />
      </g>
    )
  })
})

function InteractiveChart({
  ariaLabel,
  chart,
  onTimeRangeSelect,
  selectedBucket,
  useUtc,
}: {
  ariaLabel: string
  chart: ChartData
  onTimeRangeSelect: (range: TimeRange) => void
  selectedBucket: string | undefined
  useUtc: boolean
}) {
  const [dragSelection, setDragSelection] = useState<DragSelection>()
  const [hoveredPoint, setHoveredPoint] = useState<ChartPoint>()
  const visibleHoveredPoint =
    hoveredPoint && (!selectedBucket || hoveredPoint.entry.bucket === selectedBucket)
      ? hoveredPoint
      : undefined

  const handlePointEnter = useCallback((point: ChartPoint) => setHoveredPoint(point), [])
  const handlePointLeave = useCallback(() => setHoveredPoint(undefined), [])

  const handlePointerDown = useCallback(
    (event: ReactPointerEvent<SVGSVGElement>) => {
      if (event.button !== 0 || chart.startMs === chart.endMs) return
      const x = getChartX(event)
      event.currentTarget.setPointerCapture?.(event.pointerId)
      setHoveredPoint(undefined)
      setDragSelection({currentX: x, pointerId: event.pointerId, startX: x})
    },
    [chart.endMs, chart.startMs],
  )

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<SVGSVGElement>) => {
      if (!dragSelection || dragSelection.pointerId !== event.pointerId) return
      const x = getChartX(event)
      setDragSelection({...dragSelection, currentX: x})
    },
    [dragSelection],
  )

  const handlePointerUp = useCallback(
    (event: ReactPointerEvent<SVGSVGElement>) => {
      if (!dragSelection || dragSelection.pointerId !== event.pointerId) return
      event.currentTarget.releasePointerCapture?.(event.pointerId)
      const currentX = getChartX(event)
      const left = Math.min(dragSelection.startX, currentX)
      const right = Math.max(dragSelection.startX, currentX)

      setDragSelection(undefined)
      if (right - left < 8) return

      onTimeRangeSelect({
        end: chartXToTimestamp(right, chart),
        start: chartXToTimestamp(left, chart),
      })
    },
    [chart, dragSelection, onTimeRangeSelect],
  )

  const handlePointerCancel = useCallback(() => setDragSelection(undefined), [])

  return (
    <div {...stylex.props(styles.chartContainer)}>
      <svg
        aria-label={ariaLabel}
        data-duration-scale="linear"
        onPointerCancel={handlePointerCancel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        role="img"
        style={{
          cursor: dragSelection ? 'grabbing' : 'crosshair',
          display: 'block',
          height: 'auto',
          touchAction: 'none',
          userSelect: 'none',
          width: '100%',
        }}
        viewBox="0 0 800 240"
      >
        <ChartGrid maxDurationMs={chart.maxDurationMs} />
        <ChartPoints
          onPointEnter={handlePointEnter}
          onPointLeave={handlePointLeave}
          points={chart.points}
          selectedBucket={selectedBucket}
          useUtc={useUtc}
        />
        {dragSelection ? <SelectionOverlay selection={dragSelection} /> : null}
        <text
          fill="var(--card-muted-fg-color)"
          fontSize="11"
          x={CHART_PADDING.left}
          y={CHART_HEIGHT - 6}
        >
          {chart.startLabel}
        </text>
        <text
          fill="var(--card-muted-fg-color)"
          fontSize="11"
          textAnchor="end"
          x={CHART_WIDTH - CHART_PADDING.right}
          y={CHART_HEIGHT - 6}
        >
          {chart.endLabel}
        </text>
      </svg>

      {visibleHoveredPoint ? <PointTooltip point={visibleHoveredPoint} useUtc={useUtc} /> : null}
    </div>
  )
}

function getTooltipPosition(x: number, y: number): CSSProperties {
  const translateX = x < 170 ? '0' : x > CHART_WIDTH - 170 ? '-100%' : '-50%'
  const translateY = y < 92 ? '12px' : 'calc(-100% - 10px)'

  return {
    left: `${(x / CHART_WIDTH) * 100}%`,
    top: `${(y / CHART_HEIGHT) * 100}%`,
    transform: `translate(${translateX}, ${translateY})`,
  }
}

function PointTooltip({point, useUtc}: {point: ChartPoint; useUtc: boolean}) {
  const {entry, style, x, y} = point
  const status =
    entry.status === 'success' ? 'Success' : entry.status === 'error' ? 'Error' : 'Aborted'

  return (
    <div
      role="tooltip"
      style={getTooltipPosition(x, y)}
      {...stylex.props(styles.tooltipPositioner)}
    >
      <StudioCard border padding={3} radius={2} shadow={2}>
        <VStack gap={3} xstyle={layoutStyles.shrinkable}>
          <HStack align="center" gap={2} xstyle={layoutStyles.shrinkable}>
            <svg aria-hidden="true" viewBox="-6 -6 12 12" {...stylex.props(styles.seriesMarker)}>
              <g fill={style.color} stroke="none">
                <PointMarker shape={style.marker} />
              </g>
            </svg>
            <Text as="div" hasCapsize type="label" weight="semibold">
              {entry.bucket}
            </Text>
          </HStack>
          <TooltipDetail label="Duration" value={formatMilliseconds(entry.durationMs)} />
          <TooltipDetail label="Started" value={formatTime(entry.startedAt, useUtc)} />
          <TooltipDetail label="API version" value={entry.apiVersion} />
          <TooltipDetail label="Status" value={status} />
        </VStack>
      </StudioCard>
    </div>
  )
}

function TooltipDetail({label, value}: {label: string; value: string}) {
  return (
    <HStack gap={3} justify="between" xstyle={layoutStyles.shrinkable}>
      <Text as="div" hasCapsize type="supporting">
        {label}
      </Text>
      <Text as="div" color="primary" hasCapsize hasTabularNumbers justify="end" type="supporting">
        {value}
      </Text>
    </HStack>
  )
}

function SelectionOverlay({selection}: {selection: DragSelection}) {
  const x = Math.min(selection.startX, selection.currentX)
  const width = Math.abs(selection.currentX - selection.startX)

  return (
    <rect
      fill="var(--sanity-color-badge-primary-dot)"
      height={CHART_HEIGHT - CHART_PADDING.top - CHART_PADDING.bottom}
      opacity={0.12}
      pointerEvents="none"
      stroke="var(--sanity-color-badge-primary-fg)"
      strokeWidth={1}
      width={width}
      x={x}
      y={CHART_PADDING.top}
    />
  )
}

function ChartGrid({maxDurationMs}: {maxDurationMs: number}) {
  const plotHeight = CHART_HEIGHT - CHART_PADDING.top - CHART_PADDING.bottom

  return [0, 0.5, 1].map((ratio) => {
    const y = CHART_PADDING.top + plotHeight * ratio
    const durationMs = maxDurationMs * (1 - ratio)

    return (
      <g key={ratio}>
        <line
          opacity={0.45}
          stroke="var(--card-border-color)"
          x1={CHART_PADDING.left}
          x2={CHART_WIDTH - CHART_PADDING.right}
          y1={y}
          y2={y}
        />
        <text
          dominantBaseline="middle"
          fill="var(--card-muted-fg-color)"
          fontSize="11"
          textAnchor="end"
          x={CHART_PADDING.left - 8}
          y={y}
        >
          {formatMilliseconds(durationMs)}
        </text>
      </g>
    )
  })
}

function PointMarker({shape}: {shape: MarkerShape}) {
  switch (shape) {
    case 'circle':
      return <circle cx={0} cy={0} r={2.5} />
    case 'cross':
      return <path d="M-1-4H1V-1H4V1H1V4H-1V1H-4V-1H-1Z" strokeLinejoin="round" />
    case 'diamond':
      return <path d="M0-3.5L3.5 0L0 3.5L-3.5 0Z" />
    case 'square':
      return <rect height={5.5} width={5.5} x={-2.75} y={-2.75} />
    case 'triangle':
      return <path d="M0-3.75L3.75 3L-3.75 3Z" />
    case 'triangle-down':
      return <path d="M-3.75-3L3.75-3L0 3.75Z" />
    default:
      return null
  }
}

function createSeriesStyles(
  entries: RequestPerformanceEntry[],
  additionalBuckets: string[] = [],
): Map<string, SeriesStyle> {
  const buckets = [...new Set([...entries.map(({bucket}) => bucket), ...additionalBuckets])].sort()

  return new Map(
    buckets.map((bucket, index) => [
      bucket,
      BUCKET_STYLES[bucket] ?? FALLBACK_STYLES[index % FALLBACK_STYLES.length] ?? QUERY_STYLE,
    ]),
  )
}

function summarizeBuckets(
  entries: RequestPerformanceEntry[],
  seriesStyles: Map<string, SeriesStyle>,
): BucketSummary[] {
  const durationsByBucket = new Map<string, number[]>()

  for (const entry of entries) {
    if (entry.status === 'aborted') continue
    const durations = durationsByBucket.get(entry.bucket) ?? []
    durations.push(entry.durationMs)
    durationsByBucket.set(entry.bucket, durations)
  }

  return [...durationsByBucket.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([bucket, durations]) => {
      const sorted = durations.toSorted((left, right) => left - right)
      return {
        bucket,
        count: sorted.length,
        maxMs: sorted.at(-1) ?? 0,
        medianMs: percentile(sorted, 0.5),
        p95Ms: percentile(sorted, 0.95),
        style: seriesStyles.get(bucket) ?? QUERY_STYLE,
      }
    })
}

function createChartData(
  entries: RequestPerformanceEntry[],
  seriesStyles: Map<string, SeriesStyle>,
  timeRange: TimeRange | undefined,
  useUtc: boolean,
): ChartData {
  if (entries.length === 0) {
    return {endLabel: '', endMs: 0, maxDurationMs: 1, points: [], startLabel: '', startMs: 0}
  }

  const timestamps = entries.map(getEntryTimestamp)
  const startMs = timeRange?.start ?? Math.min(...timestamps)
  const endMs = timeRange?.end ?? Math.max(...timestamps)
  const durationRange = endMs - startMs
  const maxDurationMs = niceMaximum(Math.max(...entries.map(({durationMs}) => durationMs)))
  const plotWidth = CHART_WIDTH - CHART_PADDING.left - CHART_PADDING.right
  const plotHeight = CHART_HEIGHT - CHART_PADDING.top - CHART_PADDING.bottom

  return {
    endLabel: formatTime(endMs, useUtc),
    endMs,
    maxDurationMs,
    points: entries.map((entry, index) => {
      const timestamp = timestamps[index] ?? startMs
      const xRatio = durationRange === 0 ? 0.5 : (timestamp - startMs) / durationRange
      return {
        entry,
        style: seriesStyles.get(entry.bucket) ?? QUERY_STYLE,
        x: CHART_PADDING.left + xRatio * plotWidth,
        y: CHART_PADDING.top + (1 - entry.durationMs / maxDurationMs) * plotHeight,
      }
    }),
    startLabel: formatTime(startMs, useUtc),
    startMs,
  }
}

function excludeEntriesStartedDuringDiagnostics(
  entries: RequestPerformanceEntry[],
  diagnosticsStartedAt: string | undefined,
  diagnosticsCompletedAt: string | undefined,
): RequestPerformanceEntry[] {
  if (!diagnosticsStartedAt || !diagnosticsCompletedAt) return entries
  const diagnosticsStart = new Date(diagnosticsStartedAt).getTime()
  const diagnosticsEnd = new Date(diagnosticsCompletedAt).getTime()
  if (Number.isNaN(diagnosticsStart) || Number.isNaN(diagnosticsEnd)) return entries

  return entries.filter((entry) => {
    const timestamp = getEntryTimestamp(entry)
    return timestamp < diagnosticsStart || timestamp > diagnosticsEnd
  })
}

function filterEntriesByTime(
  entries: RequestPerformanceEntry[],
  timeRange: TimeRange | undefined,
): RequestPerformanceEntry[] {
  if (!timeRange) return entries
  return entries.filter((entry) => {
    const timestamp = getEntryTimestamp(entry)
    return timestamp >= timeRange.start && timestamp <= timeRange.end
  })
}

function getEntryTimestamp(entry: RequestPerformanceEntry): number {
  return new Date(entry.startedAt).getTime()
}

function getChartX(event: ReactPointerEvent<SVGSVGElement>): number {
  const bounds = event.currentTarget.getBoundingClientRect()
  const ratio = bounds.width === 0 ? 0 : (event.clientX - bounds.left) / bounds.width
  return Math.min(
    CHART_WIDTH - CHART_PADDING.right,
    Math.max(CHART_PADDING.left, ratio * CHART_WIDTH),
  )
}

function chartXToTimestamp(x: number, chart: ChartData): number {
  const plotWidth = CHART_WIDTH - CHART_PADDING.left - CHART_PADDING.right
  const ratio = (x - CHART_PADDING.left) / plotWidth
  return chart.startMs + ratio * (chart.endMs - chart.startMs)
}

function percentile(sortedValues: number[], percentileValue: number): number {
  const index = Math.max(0, Math.ceil(sortedValues.length * percentileValue) - 1)
  return sortedValues[index] ?? 0
}

function niceMaximum(value: number): number {
  if (value <= 0) return 1
  const magnitude = 10 ** Math.floor(Math.log10(value))
  return Math.ceil(value / magnitude) * magnitude
}

function formatMilliseconds(value: number): string {
  return `${Math.round(value).toLocaleString()} ms`
}

function formatTime(timestamp: number | string, useUtc: boolean): string {
  const date = new Date(timestamp)
  if (!useUtc) return date.toLocaleTimeString()

  return date.toLocaleTimeString([], {
    hour: '2-digit',
    hourCycle: 'h23',
    minute: '2-digit',
    second: '2-digit',
    timeZone: 'UTC',
  })
}

function formatPointLabel(entry: RequestPerformanceEntry, useUtc: boolean): string {
  return `${entry.bucket}, ${formatMilliseconds(entry.durationMs)}, ${formatTime(entry.startedAt, useUtc)}, ${entry.status}`
}

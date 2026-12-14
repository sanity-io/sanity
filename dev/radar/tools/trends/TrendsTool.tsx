/// <reference types="vite/client" />
import {Badge} from '@astryxdesign/core/Badge'
import {Button} from '@astryxdesign/core/Button'
import {Card} from '@astryxdesign/core/Card'
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog'
import {DropdownMenu} from '@astryxdesign/core/DropdownMenu'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {IconButton} from '@astryxdesign/core/IconButton'
import {Link} from '@astryxdesign/core/Link'
import {Popover} from '@astryxdesign/core/Popover'
import {Selector} from '@astryxdesign/core/Selector'
import {Spinner} from '@astryxdesign/core/Spinner'
import {Tab, TabList} from '@astryxdesign/core/TabList'
import {Text} from '@astryxdesign/core/Text'
import {ToggleButton} from '@astryxdesign/core/ToggleButton'
import {VStack} from '@astryxdesign/core/VStack'
import {media} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {STYLE_SYSTEMS} from '@repo/utils/style-systems'
import {ActivityIcon} from '@sanity/icons/Activity'
import {ArrowRightIcon} from '@sanity/icons/ArrowRight'
import {BoltIcon} from '@sanity/icons/Bolt'
import {BugIcon} from '@sanity/icons/Bug'
import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {ClockIcon} from '@sanity/icons/Clock'
import {ColorWheelIcon} from '@sanity/icons/ColorWheel'
import {ControlsIcon} from '@sanity/icons/Controls'
import {DropIcon} from '@sanity/icons/Drop'
import {EllipsisVerticalIcon} from '@sanity/icons/EllipsisVertical'
import {ExpandIcon} from '@sanity/icons/Expand'
import {HelpCircleIcon} from '@sanity/icons/HelpCircle'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {LaunchIcon} from '@sanity/icons/Launch'
import {PackageIcon} from '@sanity/icons/Package'
import {SyncIcon} from '@sanity/icons/Sync'
import * as stylex from '@stylexjs/stylex'
import {ParentSize} from '@visx/responsive'
import {type ComponentType, type ReactNode, useEffect, useMemo, useRef, useState} from 'react'
import {useObservable} from 'react-rx'
import {catchError, map, of} from 'rxjs'
import {useDocumentStore} from 'sanity'

import {BADGE_VARIANT, CARD_VARIANT, toneText} from '../../ui/tones'
import {idSlug} from './acks'
import {ChartLegend} from './ChartLegend'
import {
  aggregateStyleSeries,
  ALL_SCENARIOS,
  availableBranches,
  buildSeries,
  CALIBRATION_EXPLAINER,
  latestSoakCharts,
  NAVIGATION_METRICS,
  primaryLines,
  settleViews,
  soakSlopeSeries,
  soakLatestValueSeries,
  calibrationSeries,
  filterByRange,
  formatValue,
  styleLabel,
  styleScenario,
  type StyleView,
  styleViews,
  TAGS_QUERY,
  TREND_QUERY,
  TREND_GROUPS,
  type TrendGroup,
  type TrendRun,
  type TrendSeries,
  type TrendTag,
  UI_OVERVIEW_KEY,
  vitalSections,
} from './data'
import {
  DEBUG_SOURCES,
  type DebugSource,
  generateDebugEngineConfidenceRuns,
  generateDebugRuns,
  generateDebugTags,
} from './debugData'
import {deltaLabel, type DriftResult, worstBySeries} from './drift'
import {DriftFeed} from './DriftFeed'
import {
  ENGINE_CONFIDENCE_DETAIL_QUERY,
  ENGINE_CONFIDENCE_DETAIL_TAG,
  ENGINE_CONFIDENCE_QUERY,
  ENGINE_CONFIDENCE_TAG,
  deepLinkTargetLoaded,
  type EngineConfidenceDetail,
  engineConfidenceDetailOf,
  type EngineConfidenceRunSummary,
  engineConfidenceSeries,
  filterEngineRunsByRange,
} from './engineConfidence'
import {EngineConfidencePanel} from './EngineConfidencePanel'
import {type LayerState, useLayerState} from './layers'
import {sourceFileUrl, webVitalDocUrl} from './links'
import {MAX_COMPARE_BRANCHES} from './palette'
import {SqrlBanner} from './SqrlBanner'
import {seriesHasCalibration, TrendChart} from './TrendChart'
import {type DriftState, useDriftState} from './useDriftState'
import {useUrlState} from './useUrlState'
import {WeeklyCard, type WeeklyVariant} from './WeeklyBars'

const RANGES = [
  {label: 'Last 30 days', days: 30},
  {label: 'Last 90 days', days: 90},
  {label: 'All time', days: null},
] as const

/** One glanceable glyph per metric-group tab; titles stay the identifier. */
const GROUP_ICONS: Record<TrendGroup, ComponentType> = {
  vitals: ActivityIcon,
  navigation: ArrowRightIcon,
  responsiveness: BoltIcon,
  load: ClockIcon,
  bundle: PackageIcon,
  styles: ColorWheelIcon,
  soak: DropIcon,
  settle: SyncIcon,
  engine: BugIcon,
  environment: ControlsIcon,
}

const systemColor = (id: 'ui5' | 'ui4' | 'styled') =>
  STYLE_SYSTEMS.find((system) => system.id === id)!.color

/**
 * The weekly histograms of the style-migration tab, modelled on Linear's
 * "StyleX adoption per week" charts: a 100%-stacked bar per week for the
 * shares (the filled part climbing to the top is the point), a plain bar
 * per week for the counts and sizes that should sink to the axis. Keyed by
 * the series they redraw (`styles:<scenario>:<label>`, the headline line of a
 * paired chart); the colors are the style systems' own, the same ones the
 * test studio widget paints its donut and outlines with.
 */
const WEEKLY_CHARTS: {
  label: string
  title: string
  description: string
  goal: 'higher' | 'lower'
  variant: WeeklyVariant
}[] = [
  {
    label: 'UI share',
    title: 'UI v5 adoption per week',
    description:
      'Rendered @sanity/ui components that are v5, as a share of all @sanity/ui components on the page, per calendar week (median of that week\u2019s runs). The remainder is still on v4. Weeks before the build shipped @sanity/ui v5 draw no bar: there was nothing to adopt yet.',
    goal: 'higher',
    variant: {
      kind: 'share',
      fill: {label: '@sanity/ui v5', color: systemColor('ui5')},
      remainder: {label: '@sanity/ui v4', color: systemColor('ui4')},
    },
  },
  {
    label: 'styled-components instances',
    title: 'styled-components removal per week',
    description:
      'Rendered nodes still styled by styled-components on the page, per calendar week (median of that week\u2019s runs) — the escape hatch shrinking towards zero.',
    goal: 'lower',
    variant: {kind: 'level', color: systemColor('styled')},
  },
  {
    label: 'styled-components CSS rule share',
    title: 'styled-components share of CSS rules per week',
    description:
      'CSS rules styled-components inserted at runtime, as a share of every readable rule on the page, per calendar week. The remainder is static CSS the browser could cache.',
    goal: 'lower',
    variant: {
      kind: 'share',
      fill: {label: 'styled-components rules', color: systemColor('styled')},
      remainder: {label: 'other CSS rules', color: 'var(--sanity-color-surface-default-icon)'},
    },
  },
  {
    label: 'styled-components CSS bytes',
    title: 'styled-components CSS weight per week',
    description:
      'UTF-8 size of the CSS styled-components inserted at runtime, per calendar week (median of that week\u2019s runs) — work the browser does on every load instead of downloading a stylesheet.',
    goal: 'lower',
    variant: {kind: 'level', color: systemColor('styled')},
  },
]

type DataSource = 'live' | DebugSource

/**
 * Focus-pulse for a jumped-to / deep-linked chart: the ring fades in, holds,
 * then eases out over ~2s so the eye is drawn to the right card without a
 * jarring flash. Injected once at the tool root.
 */
const FOCUS_PULSE_CSS = `
@keyframes chart-focus-pulse {
  0%   { box-shadow: 0 0 0 0 var(--sanity-color-focus-ring); }
  15%  { box-shadow: 0 0 0 3px var(--sanity-color-focus-ring); }
  70%  { box-shadow: 0 0 0 3px var(--sanity-color-focus-ring); }
  100% { box-shadow: 0 0 0 0 rgba(0, 0, 0, 0); }
}
.chart-focus-pulse {
  animation: chart-focus-pulse 2s ease-in-out;
  border-radius: 6px;
}
@media (prefers-reduced-motion: reduce) {
  .chart-focus-pulse { animation: none; box-shadow: 0 0 0 2px var(--sanity-color-focus-ring); }
}
`

interface LiveState {
  runs: TrendRun[] | null
  error: string | null
}

interface EngineLiveState {
  runs: EngineConfidenceRunSummary[] | null
  error: string | null
}

const styles = stylex.create({
  grow: {flexBasis: '0%', flexGrow: 1, minWidth: 0},
  noShrink: {flexShrink: 0},
  infoContent: {maxWidth: 260},
  pickerContent: {maxWidth: 280},
  titleButton: {
    background: 'none',
    border: 0,
    color: 'inherit',
    cursor: 'pointer',
    font: 'inherit',
    margin: 0,
    padding: 0,
    textAlign: 'left',
  },
  plainLink: {color: 'inherit', textDecoration: 'none'},
  page: {boxSizing: 'border-box', height: '100%', overflow: 'auto'},
  container: {marginInline: 'auto', maxWidth: 'var(--sanity-container-3)', width: '100%'},
  grid: {
    display: 'grid',
    gap: 16,
    gridTemplateColumns: {
      default: 'repeat(1, minmax(0, 1fr))',
      [media.media2]: 'repeat(2, minmax(0, 1fr))',
    },
  },
  weeklyGrid: {
    display: 'grid',
    gap: 12,
    gridTemplateColumns: {
      default: 'repeat(1, minmax(0, 1fr))',
      [media.media1]: 'repeat(2, minmax(0, 1fr))',
    },
  },
  chartGrid: {
    display: 'grid',
    gap: 12,
    gridTemplateColumns: {
      default: 'repeat(1, minmax(0, 1fr))',
      [media.media2]: 'repeat(2, minmax(0, 1fr))',
      [media.media3]: 'repeat(3, minmax(0, 1fr))',
    },
  },
})

function InfoButton(props: {
  text: string
  label: string
  sourceFile?: string
  vitalDoc?: string
  /** Shown as a second paragraph on charts that draw the calibration line. */
  calibrationNote?: string
}) {
  return (
    <Popover
      label={props.label}
      padding={3}
      content={
        <VStack xstyle={styles.infoContent}>
          <VStack gap={3}>
            <Text type="supporting" color="secondary" as="div">
              {props.text}
            </Text>
            {props.calibrationNote && (
              <Text type="supporting" color="secondary" as="div">
                {props.calibrationNote}
              </Text>
            )}
            {(props.vitalDoc || props.sourceFile) && (
              <VStack gap={2}>
                {/* Reference doc for the Web Vital itself (web.dev) */}
                {props.vitalDoc && (
                  <Link
                    href={props.vitalDoc}
                    isExternalLink
                    label="Learn about this metric on web.dev (opens in a new tab)"
                    type="supporting"
                    color="primary"
                  >
                    <HStack align="center" gap={1}>
                      <Icon icon={LaunchIcon} size="sm" />
                      About this metric (web.dev)
                    </HStack>
                  </Link>
                )}
                {props.sourceFile && (
                  <Link
                    href={sourceFileUrl(props.sourceFile)}
                    isExternalLink
                    label="View scenario source (opens in a new tab)"
                    type="supporting"
                    color="primary"
                  >
                    <HStack align="center" gap={1}>
                      <Icon icon={LaunchIcon} size="sm" />
                      View scenario source
                    </HStack>
                  </Link>
                )}
              </VStack>
            )}
          </VStack>
        </VStack>
      }
    >
      <IconButton
        variant="ghost"
        size="sm"
        icon={<Icon icon={InfoOutlineIcon} />}
        label={props.label}
      />
    </Popover>
  )
}

function BranchPicker(props: {
  branches: string[]
  selected: string[]
  onToggle: (branch: string) => void
}) {
  const {branches, selected, onToggle} = props
  if (branches.length < 2) return null

  const label =
    selected.length === 1
      ? selected[0]
      : selected.length === branches.length
        ? 'All branches'
        : `${selected.length} branches`

  return (
    <Popover
      label="Filter by branch"
      padding={2}
      content={
        <VStack xstyle={styles.pickerContent}>
          <VStack gap={1}>
            <VStack paddingInline={2} paddingBlock={1}>
              <Text size="xsm" color="secondary" as="div">
                Compare up to {MAX_COMPARE_BRANCHES} branches
              </Text>
            </VStack>
            {branches.map((branch) => {
              const checked = selected.includes(branch)
              const atCap = !checked && selected.length >= MAX_COMPARE_BRANCHES
              return (
                <ToggleButton
                  key={branch}
                  label={branch}
                  isDisabled={atCap}
                  isPressed={checked}
                  onPressedChange={() => onToggle(branch)}
                  icon={checked ? <Icon icon={CheckmarkIcon} /> : undefined}
                >
                  {branch}
                </ToggleButton>
              )
            })}
          </VStack>
        </VStack>
      }
    >
      <Button
        variant="secondary"
        label="Filter by branch"
        endContent={<Icon icon={ChevronDownIcon} />}
      >
        {label}
      </Button>
    </Popover>
  )
}

/**
 * The chart-card acknowledgement menu behind a single ⋮. When the metric is
 * active it offers silence / snooze / (mark-fixed for regressions); when it's
 * already acknowledged it offers Un-ack — one control either way.
 */
function AckMenu(props: {
  seriesKey: string
  branch: string
  direction: 'regression' | 'improvement' | 'neutral'
  acked: boolean
  onAck: (state: 'silenced' | 'snoozed' | 'fixed') => void
  onUnack: () => void
}) {
  return (
    <DropdownMenu
      // Slugged: series keys contain spaces/`·`, which are invalid in DOM ids
      // and split the aria-labelledby reference list
      id={`ack-card-${idSlug(`${props.seriesKey}-${props.branch}`)}`}
      renderTrigger={(triggerProps) => (
        <IconButton
          {...triggerProps}
          variant="ghost"
          size="sm"
          icon={<Icon icon={EllipsisVerticalIcon} />}
          label={props.acked ? 'Acknowledged' : 'Acknowledge'}
        />
      )}
      items={
        props.acked
          ? [{label: 'Reopen', onClick: props.onUnack}]
          : [
              {label: 'Silence', onClick: () => props.onAck('silenced')},
              {label: 'Snooze 7 days', onClick: () => props.onAck('snoozed')},
              // "Mark fixed" only makes sense for a regression — an improvement
              // has nothing to fix
              ...(props.direction === 'regression'
                ? [{label: 'Mark fixed', onClick: () => props.onAck('fixed')}]
                : []),
            ]
      }
    />
  )
}

/** DOM id for a chart card — slugged, since series keys contain `·`/spaces. */
function chartDomId(seriesKey: string): string {
  return `chart-${idSlug(seriesKey)}`
}

function driftBadge(entry: DriftResult): {tone: 'caution' | 'positive'; label: string} {
  // The arrow is the value's direction, the tone the verdict's: on a
  // higher-is-better series (UI v5 share) a regression points down
  const arrow = entry.baseline.delta > 0 ? '↑' : '↓'
  return {
    tone: entry.direction === 'regression' ? 'caution' : 'positive',
    label: `${arrow} ${deltaLabel(entry.baseline, entry.unit)}`,
  }
}

function SeriesCard(props: {
  series: TrendSeries
  height: number
  drift?: DriftResult
  silenced?: DriftResult
  /** The baseline to draw, flagged or not. Falls back to the flagged one. */
  baseline?: DriftResult
  focused?: boolean
  onFocus?: () => void
  onAck?: (state: 'silenced' | 'snoozed' | 'fixed') => void
  onUnack?: () => void
  layers?: LayerState
  /** Release tags for the chart's markers. */
  tags?: TrendTag[]
  /** Open this chart in the maximized dialog. Absent = not expandable. */
  onExpand?: () => void
  /**
   * Rendered inside the maximize dialog. The card is then the superset view:
   * no expand button (it's already expanded), the description reads as visible
   * text instead of hiding behind ⓘ, and the release markers carry labels —
   * all things there is room for at dialog width and not in a grid cell.
   */
  expanded?: boolean
}) {
  const {
    series,
    height,
    drift,
    silenced,
    baseline,
    focused,
    onFocus,
    onAck,
    onUnack,
    layers,
    tags,
    onExpand,
    expanded,
  } = props
  // The overlay draws from any computed baseline; the badge and tint only from a
  // flagged one
  const overlay = baseline ?? drift ?? silenced
  // Latest value of the judged line — a headline number only when there is
  // exactly one: a lone line, or a paired chart's headline (its v5 line)
  const judged = primaryLines(series)
  const latest = judged.length === 1 ? judged[0].points.at(-1) : undefined
  const badge = drift ? driftBadge(drift) : null
  return (
    // A drifted chart tints its card so it stands out in the grid; the badge
    // in the header carries the exact move and the ⋮ menu acknowledges it —
    // the same silence/snooze/fix as the feed, right where you're looking. A
    // silenced chart drops the tint but keeps a muted marker + Un-ack, so it's
    // reversible without opening the feed. `focused` flashes a ring when you
    // deep-link / jump to this chart from the feed.
    <Card
      id={chartDomId(series.key)}
      padding={3}
      variant={badge ? CARD_VARIANT[badge.tone] : CARD_VARIANT.default}
      // A short pulsing ring when jumped-to / deep-linked (see FOCUS_PULSE_CSS)
      className={focused ? 'chart-focus-pulse' : undefined}
    >
      <VStack gap={3}>
        {/* Two header rows: the title owns the first (with the menu/info
            controls right-aligned), and the stat row beneath pairs the drift
            badge with the latest value — the number sits next to the
            percentage it contextualizes instead of floating top-right while
            the badge wraps under a long title. */}
        <HStack align="center" justify="between" gap={3}>
          <div {...stylex.props(styles.grow)}>
            {/* In the dialog the title lives in the dialog header — repeating it
                here would only push the plot down. Clicking the grid card's
                title deep-links to that chart (shareable focus). */}
            {expanded ? null : onFocus ? (
              <button
                type="button"
                {...stylex.props(styles.titleButton)}
                onClick={onFocus}
                title="Go to chart"
              >
                <Text type="label" as="div">
                  {series.title}
                </Text>
              </button>
            ) : (
              <Text type="label" as="div">
                {series.title}
              </Text>
            )}
          </div>
          <HStack align="center" gap={2} xstyle={styles.noShrink}>
            {(drift || silenced) && (onAck || onUnack) && (
              <AckMenu
                seriesKey={(drift ?? silenced)!.seriesKey}
                branch={(drift ?? silenced)!.branch}
                direction={(drift ?? silenced)!.direction}
                acked={!drift && Boolean(silenced)}
                onAck={onAck ?? (() => {})}
                onUnack={onUnack ?? (() => {})}
              />
            )}
            {onExpand && (
              <IconButton
                variant="ghost"
                size="sm"
                icon={<Icon icon={ExpandIcon} />}
                label={`Expand ${series.title}`}
                onClick={onExpand}
              />
            )}
            {/* Context hidden behind the info button so the grid stays
                scannable — one click, not a paragraph per card. In the dialog
                it's redundant: the description is already visible text there. */}
            {!expanded && (
              <InfoButton
                text={series.description}
                label={`About ${series.title}`}
                sourceFile={series.sourceFile}
                vitalDoc={webVitalDocUrl(series.title)}
                // Explain the dotted context line where the chart is explained —
                // "calibration of what?" shouldn't require the Calibration tab
                calibrationNote={seriesHasCalibration(series) ? CALIBRATION_EXPLAINER : undefined}
              />
            )}
          </HStack>
        </HStack>
        {/* The dialog has room for the paragraph the grid cannot afford — the
            whole point of maximizing is more context per chart, not just a
            bigger plot. */}
        {expanded && (
          <Text type="supporting" color="secondary" as="div">
            {series.description}
            {seriesHasCalibration(series) ? ` ${CALIBRATION_EXPLAINER}` : ''}
          </Text>
        )}
        {(badge || silenced || latest) && (
          // Value first, badge after — "64ms ↓ -22%" reads as a statement
          // qualified by its move, where badge-first read as two stats
          <HStack align="center" gap={2} wrap="wrap">
            {latest && (
              <Text
                type="supporting"
                color="secondary"
                aria-label={`Latest run: ${formatValue(latest.value, series.unit)}`}
                as="div"
              >
                {formatValue(latest.value, series.unit)}
              </Text>
            )}
            {badge && <Badge variant={BADGE_VARIANT[badge.tone]} label={badge.label} />}
            {!badge && silenced && <Badge variant="neutral" label="acknowledged" />}
          </HStack>
        )}
        {/* Explicit height: ParentSize's default height:100% collapses to 0
            inside an auto-height Stack row, and a 0-sized parent means no
            chart gets rendered at all */}
        <ParentSize debounceTime={50} style={{height}}>
          {({width}) => (
            <TrendChart
              series={series}
              width={width}
              height={height}
              drift={overlay}
              layers={layers}
              tags={tags}
              // Resting marker labels need ~40px per marker; only the dialog has it
              showTagLabels={expanded}
            />
          )}
        </ParentSize>
        <ChartLegend series={series} drift={overlay} layers={layers} tags={tags} />
      </VStack>
    </Card>
  )
}

/**
 * Blank state for a tab whose group has no data in the selected range. Every
 * group is always a tab (a fixed layout is learnable), so each needs one.
 */
function EmptyGroup(props: {children: ReactNode}) {
  return (
    <Card variant={CARD_VARIANT.transparent} padding={5}>
      <Text type="supporting" color="secondary" as="div">
        {props.children}
      </Text>
    </Card>
  )
}

/** The responsive chart grid used by every group and soak sub-view. */
function ChartGrid(props: {
  series: TrendSeries[]
  /** Rendered instead of the grid when there is nothing to plot. */
  emptyMessage?: ReactNode
  driftBySeries?: Map<string, DriftResult>
  silencedBySeries?: Map<string, DriftResult>
  /** Baselines for the chart overlay, including sub-threshold ones. */
  baselineBySeries?: Map<string, DriftResult>
  drift?: DriftState
  focusedKey?: string | null
  onFocusMetric?: (seriesKey: string) => void
  layers?: LayerState
  /** Release tags for the charts' markers. */
  tags?: TrendTag[]
  onExpand?: (seriesKey: string) => void
}) {
  if (props.series.length === 0 && props.emptyMessage !== undefined) {
    return <EmptyGroup>{props.emptyMessage}</EmptyGroup>
  }
  return (
    <div {...stylex.props(styles.chartGrid)}>
      {props.series.map((entry) => {
        const entryDrift = props.driftBySeries?.get(entry.key)
        const entrySilenced = props.silencedBySeries?.get(entry.key)
        const entryBaseline = props.baselineBySeries?.get(entry.key)
        return (
          <SeriesCard
            key={entry.key}
            series={entry}
            height={128}
            drift={entryDrift}
            silenced={entrySilenced}
            baseline={entryBaseline}
            focused={props.focusedKey === entry.key}
            onFocus={props.onFocusMetric ? () => props.onFocusMetric!(entry.key) : undefined}
            onAck={
              entryDrift && props.drift ? (state) => props.drift!.ack(entryDrift, state) : undefined
            }
            onUnack={
              entrySilenced && props.drift ? () => props.drift!.clear(entrySilenced) : undefined
            }
            layers={props.layers}
            tags={props.tags}
            onExpand={props.onExpand ? () => props.onExpand!(entry.key) : undefined}
          />
        )
      })}
    </div>
  )
}

/**
 * The soak section is heavy (3 views × up to 7 charts), so it gets its own
 * sub-tabs rather than dumping every chart at once: slope-per-run,
 * end-of-run value, and the latest run's minute-by-minute curves.
 */
function SoakPanel(props: {
  slopes: TrendSeries[]
  endValues: TrendSeries[]
  layers?: LayerState
  tags?: TrendTag[]
  onExpand?: (seriesKey: string) => void
  latest: {run: TrendRun; charts: TrendSeries[]} | null
}) {
  const {slopes, endValues, latest} = props
  const views = [
    slopes.length > 0 && {
      id: 'slope',
      label: 'Slope over runs',
      hint: 'Per-minute slope, across runs. Is a leak or degradation worsening release over release?',
      charts: slopes,
    },
    endValues.length > 0 && {
      id: 'end',
      label: 'End of run',
      hint: 'End-of-run value, across runs: where each metric landed by the end of the soak.',
      charts: endValues,
    },
    latest &&
      latest.charts.length > 0 && {
        id: 'latest',
        label: 'Latest run',
        hint: `Latest soak run: ${latest.run.git?.branch ?? 'unknown'} @ ${latest.run.git?.sha?.slice(0, 10) ?? '?'}, minute by minute.`,
        charts: latest.charts,
      },
  ].filter(Boolean) as {id: string; label: string; hint: string; charts: TrendSeries[]}[]

  const [view, setView] = useUrlState('soak', views[0]?.id ?? 'slope')
  const active = views.find((v) => v.id === view) ?? views[0]
  if (!active) {
    return (
      <EmptyGroup>
        No soak runs in this range. Soak mode runs once a day from main (the track-main benchmark);
        try a longer range.
      </EmptyGroup>
    )
  }

  return (
    <VStack gap={3}>
      <TabList role="tablist" value={active.id} onChange={setView}>
        {views.map((v) => (
          <Tab key={v.id} value={v.id} label={v.label} panelId={`soak-panel-${v.id}`} />
        ))}
      </TabList>
      <div role="tabpanel" id={`soak-panel-${active.id}`} aria-label={active.label}>
        <VStack gap={3}>
          <Text type="supporting" color="secondary" as="div">
            {active.hint}
          </Text>
          <ChartGrid
            series={active.charts}
            layers={props.layers}
            tags={props.tags}
            onExpand={props.onExpand}
          />
        </VStack>
      </div>
    </VStack>
  )
}

/**
 * The settle group behind sub-tabs, one per question (tripwire count, time to
 * settle, activity after ready, component renders — see settleViews). Unlike
 * soak, these are ordinary run-history series, so they keep the drift/ack
 * plumbing the plain grid has. Renders a blank state instead of nothing when
 * the range holds no settle runs, since the tab is always shown.
 */
function SettlePanel(props: {
  series: TrendSeries[]
  driftBySeries: Map<string, DriftResult>
  silencedBySeries: Map<string, DriftResult>
  baselineBySeries: Map<string, DriftResult>
  drift: DriftState
  focusedKey: string | null
  onFocusMetric: (seriesKey: string) => void
  layers: LayerState
  tags: TrendTag[]
  onExpand: (seriesKey: string) => void
  /** Explicit `?settle=` sub-tab ('' = none) and the deep-linked `?chart=` key. */
  view: string
  onViewChange: (id: string) => void
  chartKey: string
  /** The focused chart lives in another sub-tab the user just left. */
  onLeaveChart: () => void
}) {
  const views = useMemo(() => settleViews(props.series), [props.series])
  // Same rule as the group tabs: an explicit sub-tab wins, else the sub-tab
  // holding the deep-linked/focused chart (so a drift-feed jump or a shared
  // ?chart= link lands on the grid that has it), else the first.
  const active =
    views.find((v) => v.id === props.view) ??
    (props.chartKey
      ? views.find((v) => v.series.some((entry) => entry.key === props.chartKey))
      : undefined) ??
    views[0]

  if (!active) {
    return (
      <EmptyGroup>
        No settle runs in this range. Settle mode runs once a day from main (the track-main
        benchmark) against the customization build; locally,{' '}
        <code>pnpm bench run --mode settle</code> prints the same numbers as terminal charts.
      </EmptyGroup>
    )
  }

  return (
    <VStack gap={3}>
      <TabList
        role="tablist"
        value={active.id}
        onChange={(id) => {
          props.onViewChange(id)
          // As with the group tabs: a focused chart in another sub-tab
          // must not linger in the shareable URL once navigated away
          const next = views.find((v) => v.id === id)
          if (
            props.chartKey &&
            next &&
            !next.series.some((entry) => entry.key === props.chartKey)
          ) {
            props.onLeaveChart()
          }
        }}
      >
        {views.map((v) => (
          <Tab key={v.id} value={v.id} label={v.label} panelId={`settle-panel-${v.id}`} />
        ))}
      </TabList>
      <div role="tabpanel" id={`settle-panel-${active.id}`} aria-label={active.label}>
        <VStack gap={3}>
          <Text type="supporting" color="secondary" as="div">
            {active.hint}
          </Text>
          <ChartGrid
            series={active.series}
            driftBySeries={props.driftBySeries}
            silencedBySeries={props.silencedBySeries}
            baselineBySeries={props.baselineBySeries}
            drift={props.drift}
            focusedKey={props.focusedKey}
            onFocusMetric={props.onFocusMetric}
            layers={props.layers}
            tags={props.tags}
            onExpand={props.onExpand}
          />
        </VStack>
      </div>
    </VStack>
  )
}

/**
 * The style-migration group behind sub-tabs: one per migration (UI v5
 * adoption, styled-components), each laid out like the Vitals tab — a section
 * per metric with a card per scenario, since the question is the same ("how
 * is this number doing, everywhere?") — plus a "Per week" view that redraws
 * the headline series as weekly histograms (`WeeklyCard`), the reading a
 * months-long migration deserves: a staircase, not a noisy line. The weekly
 * view leads with every scenario summed into one set of charts, then repeats
 * the set per scenario — everything on one scrolling page, no picker to find.
 * The metric views keep the drift/ack plumbing the plain grid has (a share
 * that drops is a regression worth a badge, see drift.ts on `goal: 'higher'`).
 */
function StylesPanel(props: {
  /** Per-scenario style series (group `styles`). */
  series: TrendSeries[]
  /** The cross-scenario aggregate (aggregateStyleSeries), for the weekly view. */
  aggregate: TrendSeries[]
  driftBySeries: Map<string, DriftResult>
  silencedBySeries: Map<string, DriftResult>
  baselineBySeries: Map<string, DriftResult>
  drift: DriftState
  focusedKey: string | null
  onFocusMetric: (seriesKey: string) => void
  layers: LayerState
  tags: TrendTag[]
  onExpand: (seriesKey: string) => void
  /** Explicit `?styles=` sub-tab ('' = none) and the deep-linked `?chart=` key. */
  view: string
  onViewChange: (id: string) => void
  chartKey: string
  /** The focused chart lives in another sub-tab the user just left. */
  onLeaveChart: () => void
}) {
  const views = useMemo(() => styleViews(props.series), [props.series])
  const scenarios = useMemo(
    () => [...new Set(props.series.map(styleScenario))].sort(),
    [props.series],
  )
  const tabs = [
    ...views.map((view) => ({id: view.id as string, label: view.label})),
    // The weekly view exists whenever any style series does: it redraws the
    // same points, so it can never be emptier than the metric views
    ...(scenarios.length > 0 ? [{id: 'weekly', label: 'Per week'}] : []),
  ]
  // The all-scenarios cards each view leads with: the adoption overview score
  // on the UI view, and for styled-components and CSS weight one summed card
  // per metric the view has a section for, in section order — so the top of
  // the page answers "how is it doing overall?" before the per-scenario
  // breakdown.
  // Declared before the sub-tab resolution below, which reads them.
  const overview = props.aggregate.find((entry) => entry.key === UI_OVERVIEW_KEY)
  const viewTotals = (view: StyleView) =>
    view.sections.flatMap((section) =>
      props.aggregate.filter((entry) => styleLabel(entry) === section.id),
    )
  // Same rule as the group tabs: an explicit sub-tab wins, else the sub-tab
  // holding the deep-linked/focused chart — including the all-scenarios cards,
  // which sit on the view whose sections they total — else the first
  const holdsChart = (viewId: string, key: string) => {
    const view = views.find((candidate) => candidate.id === viewId)
    if (!view) return false
    if (viewId === 'ui5' && key === UI_OVERVIEW_KEY) return true
    if (viewTotals(view).some((entry) => entry.key === key)) return true
    return view.sections.some((section) => section.series.some((entry) => entry.key === key))
  }
  const activeId =
    tabs.find((tab) => tab.id === props.view)?.id ??
    (props.chartKey ? tabs.find((tab) => holdsChart(tab.id, props.chartKey))?.id : undefined) ??
    tabs[0]?.id

  if (!activeId) {
    return (
      <EmptyGroup>
        No style-migration data in this range. The style census rides along on every benchmark
        scenario from the run that introduced it; try a longer range, or wait for the next daily
        run.
      </EmptyGroup>
    )
  }

  // The weekly cards for one scope (a scenario, or the summed aggregate):
  // WEEKLY_CHARTS order, dropping charts the scope has no series for
  const weeklyCards = (scope: string, entries: TrendSeries[]) => {
    const byLabel = new Map(entries.map((entry) => [styleLabel(entry), entry]))
    return WEEKLY_CHARTS.flatMap((chart) => {
      const entry = byLabel.get(chart.label)
      return entry ? [{...chart, series: entry, scope}] : []
    })
  }
  const weeklySections = [
    {
      id: ALL_SCENARIOS,
      title: 'All scenarios',
      note: 'summed over every scenario page per commit; shares weighted by what each page renders',
      cards: weeklyCards(ALL_SCENARIOS, props.aggregate),
    },
    ...scenarios.map((scenario) => ({
      id: scenario,
      title: scenario,
      note: undefined,
      cards: weeklyCards(
        scenario,
        props.series.filter((entry) => styleScenario(entry) === scenario),
      ),
    })),
  ].filter((section) => section.cards.length > 0)
  const activeView = views.find((view) => view.id === activeId)

  return (
    <VStack gap={3}>
      <TabList
        role="tablist"
        value={activeId}
        onChange={(id) => {
          props.onViewChange(id)
          if (props.chartKey && !holdsChart(id, props.chartKey)) props.onLeaveChart()
        }}
      >
        {tabs.map((tab) => (
          <Tab key={tab.id} value={tab.id} label={tab.label} panelId={`styles-panel-${tab.id}`} />
        ))}
      </TabList>
      <div
        role="tabpanel"
        id={`styles-panel-${activeId}`}
        aria-label={tabs.find((tab) => tab.id === activeId)?.label}
      >
        {activeView ? (
          <VStack gap={3}>
            <Text type="supporting" color="secondary" as="div">
              {activeView.hint}
            </Text>
            <VStack gap={6} paddingBlockStart={3}>
              {/* The adoption overview score leads the UI view: every scenario's
                  v5 and v4 counts summed per commit, then divided — one number
                  for the whole migration, drawn full width because it is the
                  headline the per-scenario cards below break down. Same
                  SeriesCard as the grid, so it drifts, acks, maximizes and
                  opens runs like every other chart. */}
              {activeView.id === 'ui5' && overview && (
                <VStack gap={5}>
                  <HStack align="center" gap={2}>
                    <Text type="supporting" weight="semibold" as="div">
                      Overall adoption
                    </Text>
                    <Text type="supporting" color="secondary" as="div">
                      every scenario summed per commit, Σ v5 ÷ Σ (v5 + v4) · higher is better
                    </Text>
                  </HStack>
                  <SeriesCard
                    series={overview}
                    height={200}
                    drift={props.driftBySeries.get(overview.key)}
                    silenced={props.silencedBySeries.get(overview.key)}
                    baseline={props.baselineBySeries.get(overview.key)}
                    focused={props.focusedKey === overview.key}
                    onFocus={() => props.onFocusMetric(overview.key)}
                    onAck={(state) => {
                      const entry = props.driftBySeries.get(overview.key)
                      if (entry) props.drift.ack(entry, state)
                    }}
                    onUnack={() => {
                      const entry = props.silencedBySeries.get(overview.key)
                      if (entry) props.drift.clear(entry)
                    }}
                    layers={props.layers}
                    tags={props.tags}
                    onExpand={() => props.onExpand(overview.key)}
                  />
                </VStack>
              )}
              {/* The styled-components and CSS weight totals lead their view
                  the same way: every scenario page summed per commit, one card
                  per metric, so the whole picture is readable before the
                  breakdown */}
              {activeView.id !== 'ui5' && viewTotals(activeView).length > 0 && (
                <VStack gap={5}>
                  <HStack align="center" gap={2}>
                    <Text type="supporting" weight="semibold" as="div">
                      All scenarios
                    </Text>
                    <Text type="supporting" color="secondary" as="div">
                      {activeView.id === 'styled'
                        ? 'summed over every scenario page per commit; the rule share weighted by rules · lower is better'
                        : 'summed over every scenario page per commit · lower is better'}
                    </Text>
                  </HStack>
                  <ChartGrid
                    series={viewTotals(activeView)}
                    driftBySeries={props.driftBySeries}
                    silencedBySeries={props.silencedBySeries}
                    baselineBySeries={props.baselineBySeries}
                    drift={props.drift}
                    focusedKey={props.focusedKey}
                    onFocusMetric={props.onFocusMetric}
                    layers={props.layers}
                    tags={props.tags}
                    onExpand={props.onExpand}
                  />
                </VStack>
              )}
              {activeView.sections.map((section) => (
                <VStack key={section.id} gap={5}>
                  <HStack align="center" gap={2}>
                    <Text type="supporting" weight="semibold" as="div">
                      {section.label}
                    </Text>
                    <Text type="supporting" color="secondary" as="div">
                      {section.goal} is better
                    </Text>
                  </HStack>
                  <ChartGrid
                    series={section.series}
                    driftBySeries={props.driftBySeries}
                    silencedBySeries={props.silencedBySeries}
                    baselineBySeries={props.baselineBySeries}
                    drift={props.drift}
                    focusedKey={props.focusedKey}
                    onFocusMetric={props.onFocusMetric}
                    layers={props.layers}
                    tags={props.tags}
                    onExpand={props.onExpand}
                  />
                </VStack>
              ))}
            </VStack>
          </VStack>
        ) : (
          <VStack gap={3}>
            <Text type="supporting" color="secondary" as="div">
              The migration week by week: each bar is the median of that week&apos;s runs, an empty
              week had no run. Every scenario summed first, then each scenario on its own. Click a
              bar to open the week&apos;s newest run.
            </Text>
            <VStack gap={6} paddingBlockStart={3}>
              {weeklySections.map((section) => (
                <VStack key={section.id} gap={5}>
                  <HStack align="center" gap={2}>
                    <Text type="supporting" weight="semibold" as="div">
                      {section.title}
                    </Text>
                    {section.note && (
                      <Text type="supporting" color="secondary" as="div">
                        {section.note}
                      </Text>
                    )}
                  </HStack>
                  <div {...stylex.props(styles.weeklyGrid)}>
                    {section.cards.map((chart) => (
                      <WeeklyCard
                        key={`${section.id}:${chart.label}`}
                        title={`${section.title} · ${chart.title}`}
                        description={chart.description}
                        series={chart.series}
                        variant={chart.variant}
                        goal={chart.goal}
                        tags={props.tags}
                      />
                    ))}
                  </div>
                </VStack>
              ))}
            </VStack>
          </VStack>
        )}
      </div>
    </VStack>
  )
}

/**
 * One chart, maximized. The grid is 40+ small multiples — great for scanning,
 * too cramped for reading: at ~330px a 90-day window puts a release marker every
 * ~15px and the metric's own description has to hide behind an ⓘ. This is the
 * same `SeriesCard`, not a second implementation of it, given room to draw
 * labelled markers and show its description.
 *
 * State lives in `?max=<series key>` (see TrendsTool) so a maximized chart is
 * shareable and reloadable like every other view state, and opening it pushes a
 * history entry so Back closes it.
 */
function MaximizedChartDialog(props: {
  series: TrendSeries
  drift?: DriftResult
  silenced?: DriftResult
  baseline?: DriftResult
  layers?: LayerState
  tags?: TrendTag[]
  onAck?: (state: 'silenced' | 'snoozed' | 'fixed') => void
  onUnack?: () => void
  onClose: () => void
}) {
  const {series, onClose, ...rest} = props
  return (
    // width={4} rather than "fill": on a very wide monitor a full-viewport plot
    // stretches ~90 days across 2500px, which reads as a flat line no matter
    // what the metric did. Dialog owns Escape and the focus trap.
    <Dialog
      isOpen
      id="chart-maximize"
      width="var(--sanity-container-4)"
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose()
      }}
    >
      <DialogHeader title={series.title} onOpenChange={onClose} />
      <VStack>
        {/* No border/padding duplication: the card renders inside the dialog's
            own content box.

            560 rather than 460: the label gutter grew to ~112px once markers
            carried rotated '(latest)' labels, and at 460 that left the plot
            itself only ~320px — the labels had room but the data no longer did.
            This keeps ~420px of plot, which is what the original 460 was chosen
            to give, while still fitting the legend without scrolling. */}
        <SeriesCard series={series} height={560} expanded {...rest} />
      </VStack>
    </Dialog>
  )
}

export function TrendsTool() {
  const documentStore = useDocumentStore()
  const [showHelp, setShowHelp] = useState(false)
  // Source and range persist in the URL so a debug view survives reload and
  // is shareable; an unknown source falls back to live. Demo/debug data is
  // available in every build (dropdown + `?source=` param) so a synthetic view
  // is shareable and the tool is explorable before real runs exist.
  const [rangeParam, setRangeParam] = useUrlState('range', '90')
  const [sourceParam, setSourceParam] = useUrlState('source', 'live')
  // Encoding layers (median / band / baseline overlay), toggled from any chart
  // legend and applied to the whole grid — see layers.ts
  const [layersParam, setLayersParam] = useUrlState('layers', '')
  const layers = useLayerState(layersParam, setLayersParam)
  const source: DataSource =
    sourceParam === 'live' || DEBUG_SOURCES.includes(sourceParam as DebugSource)
      ? (sourceParam as DataSource)
      : 'live'
  const rangeDays = rangeParam === 'all' ? null : Number(rangeParam)

  // Realtime: listenQuery re-runs the projection whenever a benchRun changes,
  // so a cron run appears without a reload. Error state is derived in the
  // chain — if the listener dies, the stream is replaced with the error.
  const live$ = useMemo(
    () =>
      documentStore.listenQuery(TREND_QUERY, {}, {tag: 'metrics.trends'}).pipe(
        map((result): LiveState => ({runs: result as TrendRun[], error: null})),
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

  // Release tags, for the chart markers. Its own stream, and its own error
  // handling: markers are annotation, so a tag query that fails degrades to
  // "no markers" rather than poisoning the runs stream into an error card.
  // Realtime like everything else — a new release appears without a reload
  // (the daily cron re-upserts tags, and dist-tags re-point between releases).
  const liveTags$ = useMemo(
    () =>
      documentStore.listenQuery(TAGS_QUERY, {}, {tag: 'metrics.trends.tags'}).pipe(
        map((result) => result as TrendTag[]),
        catchError(() => of<TrendTag[]>([])),
      ),
    [documentStore],
  )
  const liveTags = useObservable(liveTags$, [])

  // Own stream and error state: an engine query failure must not blank the bench tabs, nor the reverse
  const engineLive$ = useMemo(
    () =>
      documentStore.listenQuery(ENGINE_CONFIDENCE_QUERY, {}, {tag: ENGINE_CONFIDENCE_TAG}).pipe(
        map((result): EngineLiveState => ({
          runs: result as EngineConfidenceRunSummary[],
          error: null,
        })),
        catchError((error: unknown) =>
          of<EngineLiveState>({
            runs: null,
            error: error instanceof Error ? error.message : String(error),
          }),
        ),
      ),
    [documentStore],
  )
  const engineLive = useObservable(engineLive$, {runs: null, error: null})
  const engineDetailLive$ = useMemo(
    () =>
      documentStore
        .listenQuery(ENGINE_CONFIDENCE_DETAIL_QUERY, {}, {tag: ENGINE_CONFIDENCE_DETAIL_TAG})
        .pipe(
          map((result) => result as EngineConfidenceDetail | null),
          catchError(() => of<EngineConfidenceDetail | null>(null)),
        ),
    [documentStore],
  )
  const engineDetailLive = useObservable(engineDetailLive$, null)

  const debugRuns = useMemo(() => (source === 'live' ? null : generateDebugRuns(source)), [source])
  const debugEngineRuns = useMemo(
    () => (source === 'live' ? null : generateDebugEngineConfidenceRuns(source)),
    [source],
  )
  const engineRuns = source === 'live' ? engineLive.runs : debugEngineRuns
  const engineDetail = useMemo(() => {
    if (source === 'live') return engineDetailLive
    const newest = debugEngineRuns?.at(-1)
    return newest ? engineConfidenceDetailOf(newest) : null
  }, [source, engineDetailLive, debugEngineRuns])
  const engineError = source === 'live' ? engineLive.error : null
  const engineLoading = source === 'live' && engineLive.runs === null && engineLive.error === null
  const runs = source === 'live' ? live.runs : debugRuns
  // Debug sources get synthetic tags too, so the marker layer (including label
  // collision) is testable offline like every other layer — see SPEC
  const debugTags = useMemo(() => (source === 'live' ? [] : generateDebugTags(source)), [source])
  const tags = source === 'live' ? liveTags : debugTags
  const error = source === 'live' ? live.error : null
  const loading = source === 'live' && live.runs === null && live.error === null

  const inRange = useMemo(() => (runs ? filterByRange(runs, rangeDays) : []), [runs, rangeDays])
  const branches = useMemo(() => availableBranches(inRange), [inRange])

  // Branch selection persists in the URL (comma-separated) so a comparison
  // is shareable. Empty/absent = default: main if present, else all.
  const [branchParam, setBranchParam] = useUrlState('branches', '')
  const selectedBranches = useMemo(() => {
    const requested = branchParam.split(',').filter(Boolean)
    const valid = requested.filter((branch) => branches.includes(branch))
    if (valid.length > 0) return valid.slice(0, MAX_COMPARE_BRANCHES)
    return branches.includes('main') ? ['main'] : branches
  }, [branchParam, branches])

  const toggleBranch = (branch: string) => {
    const next = selectedBranches.includes(branch)
      ? selectedBranches.filter((b) => b !== branch)
      : [...selectedBranches, branch].slice(0, MAX_COMPARE_BRANCHES)
    setBranchParam(next.join(','))
  }

  const filtered = useMemo(
    () => inRange.filter((run) => run.git && selectedBranches.includes(run.git.branch)),
    [inRange, selectedBranches],
  )
  // Every series, hidden ones included (the paired UI instances series exists
  // only to be summed into the all-scenarios adoption score); `series` is what
  // gets charted, deep-linked and judged
  const allSeries = useMemo(() => buildSeries(filtered), [filtered])
  const series = useMemo(() => allSeries.filter((entry) => !entry.hidden), [allSeries])
  const styleSeries = useMemo(() => series.filter((entry) => entry.group === 'styles'), [series])
  // Every scenario summed per commit — the adoption overview score and the
  // weekly view's leading section. Built from the hidden series too: the
  // summed counts are what the score divides.
  const styleAggregate = useMemo(
    () => aggregateStyleSeries(allSeries.filter((entry) => entry.group === 'styles')),
    [allSeries],
  )
  const visibleAggregate = useMemo(
    () => styleAggregate.filter((entry) => !entry.hidden),
    [styleAggregate],
  )
  const engineHistorySeries = useMemo(() => engineConfidenceSeries(engineRuns ?? []), [engineRuns])
  /**
   * Drift is computed over *all* history for the selected branches, never the
   * range-filtered view. Its baseline is defined in runs (last 7 vs prior 21),
   * so feeding it a 30-day slice would leave the baseline drawing on ~23 of 30
   * visible runs and — worse — make the verdict a function of the range picker:
   * the same metric could flag at 90d and not at 30d. The charts still render
   * `series` (the range the user chose); only the drift math reads the full
   * history. The adoption overview score is judged too, from the same full
   * history, so a batch of migrated components badges the score the day it lands.
   */
  const driftSeries = useMemo(() => {
    const all = buildSeries(
      (runs ?? []).filter((run) => run.git && selectedBranches.includes(run.git.branch)),
    )
    return [
      ...all,
      ...aggregateStyleSeries(all.filter((entry) => entry.group === 'styles')),
      ...engineHistorySeries,
    ]
  }, [runs, selectedBranches, engineHistorySeries])
  const engineRunsInRange = useMemo(
    () => filterEngineRunsByRange(engineRuns ?? [], rangeDays),
    [engineRuns, rangeDays],
  )
  const engineSeries = useMemo(() => engineConfidenceSeries(engineRunsInRange), [engineRunsInRange])
  const soakSlopes = useMemo(() => soakSlopeSeries(filtered), [filtered])
  // End-of-run soak values across runs — the "where did it land" history that
  // complements the slope view
  const soakEndValues = useMemo(() => soakLatestValueSeries(filtered), [filtered])
  // In-run soak charts are a single latest run — branch-filtered, but not
  // overlaid (each is one run's minute curve)
  const latestSoak = useMemo(() => latestSoakCharts(filtered), [filtered])
  // Calibration is host-level, not per-branch — always the full in-range set
  const calibration = useMemo(() => calibrationSeries(inRange), [inRange])

  // Calibration (the environment group) is its own tab now — it's honesty
  // context, not something you check first, so it no longer sits pinned above
  // everything. Its series carry group 'environment'.
  const environmentSeries = useMemo(
    () => [calibration, ...series.filter((entry) => entry.group === 'environment')],
    [calibration, series],
  )
  // Calibration is built even from zero runs (an empty line per branch), so
  // the environment tab's blank state keys off its points, not its presence.
  const calibrationHasPoints = calibration.lines.some((line) => line.points.length > 0)
  const vitalGroups = useMemo(
    () => vitalSections(series.filter((entry) => entry.group === 'vitals')),
    [series],
  )
  const navigationGroups = useMemo(
    () =>
      vitalSections(
        series.filter((entry) => entry.group === 'navigation'),
        NAVIGATION_METRICS,
      ),
    [series],
  )

  // Every metric group is a tab, always: a fixed layout is learnable, and a
  // group without data in the range renders a blank state saying so (see
  // EmptyGroup) rather than quietly disappearing — a new mode stays
  // discoverable before its first run lands.
  const tabs = TREND_GROUPS
  // Includes calibration and the style aggregate, which live outside `series`
  // — a deep link to either must still resolve to its tab.
  const groupById = useMemo(() => {
    const map = new Map<string, TrendGroup>()
    for (const entry of [...series, ...visibleAggregate, calibration, ...engineSeries]) {
      map.set(entry.key, entry.group)
    }
    return map
  }, [series, visibleAggregate, calibration, engineSeries])

  // Every chart the tool can show, by key — what `?max=` resolves against.
  // The soak views, the environment tab and the style aggregate build their
  // series outside `series`, so a maximize link into one of those has to find
  // them here.
  const seriesByKey = useMemo(() => {
    const map = new Map<string, TrendSeries>()
    for (const entry of [
      ...series,
      ...visibleAggregate,
      ...environmentSeries,
      ...soakSlopes,
      ...soakEndValues,
      ...(latestSoak?.charts ?? []),
    ]) {
      map.set(entry.key, entry)
    }
    return map
  }, [series, visibleAggregate, environmentSeries, soakSlopes, soakEndValues, latestSoak])

  // Deep-linkable focused chart: the `chart` URL param names the series to
  // jump to (shareable). Jumping from a drift-feed row or a chart header writes
  // it (pushState, so Back returns) and flashes a focus ring; the URL param
  // persists so the link stays shareable/reloadable.
  const [chartParam, setChartParam] = useUrlState('chart', '')

  // Tab selection. The fallback is static ('' = "no explicit tab") — a dynamic
  // fallback derived from series would be read only once by useState and never
  // update after live runs load, stranding shared ?chart= links on the wrong
  // tab. Instead resolve the active tab reactively: an explicit ?tab= wins,
  // else a deep-linked chart's group, else the first tab.
  const [tabParam, setTabParam] = useUrlState('tab', '')
  // The settle sub-tab follows the same rule ('' = derive from the chart);
  // owned here so a focus jump can clear it alongside ?tab=.
  const [settleViewParam, setSettleViewParam] = useUrlState('settle', '')
  // Likewise the style-migration sub-tab
  const [stylesViewParam, setStylesViewParam] = useUrlState('styles', '')
  const activeTab =
    tabs.find((tab) => tab.id === tabParam) ??
    (chartParam ? tabs.find((tab) => tab.id === groupById.get(chartParam)) : undefined) ??
    tabs[0]
  const metricSections = activeTab?.id === 'navigation' ? navigationGroups : vitalGroups

  // Shared drift state (feeds both the pinned feed and the per-tab badges, so
  // they can't disagree). Badge = active regressions in that group.
  const drift = useDriftState(driftSeries)
  const showBranch = series.some((s) => s.lines.length > 1)
  const [focusedKey, setFocusedKey] = useState<string | null>(null)
  // A deep-linked (?chart=) focus arms only once data is in: at mount the
  // charts don't exist yet (listenQuery hasn't emitted), so an immediate
  // scroll would silently no-op and the ring would expire unseen.
  const pendingDeepLink = useRef(chartParam)
  const engineRunsLoaded = engineRuns !== null
  useEffect(() => {
    const seriesKey = pendingDeepLink.current
    const targetLoaded =
      seriesKey.length > 0 &&
      deepLinkTargetLoaded({
        seriesKey,
        benchSeriesLoaded: series.length > 0,
        engineRunsLoaded,
      })
    if (targetLoaded) {
      setFocusedKey(seriesKey)
      pendingDeepLink.current = ''
    }
  }, [series, engineRunsLoaded])
  const focusMetric = (seriesKey: string) => {
    // One history entry per jump: push the chart param, then clear any
    // explicit tab on that same entry (replace) — the active tab derives from
    // the chart's group, and a single Back returns to the pre-jump state.
    setChartParam(seriesKey, 'push')
    setTabParam('', 'replace')
    setSettleViewParam('', 'replace')
    setStylesViewParam('', 'replace')
    setFocusedKey(seriesKey)
  }
  // Side-effects of a focus (DOM scroll + auto-clearing the ring) live in an
  // effect keyed on the focused chart. setState only happens in the rAF/timer
  // callbacks, not synchronously in the effect body (react-compiler).
  useEffect(() => {
    if (!focusedKey) return undefined
    let timer: number | undefined
    const raf = requestAnimationFrame(() => {
      const el = document.getElementById(chartDomId(focusedKey))
      el?.scrollIntoView({behavior: 'smooth', block: 'center'})
      // Let the ring play out only if the chart is actually on screen; when
      // the element is missing (chart filtered out) drop the focus right away
      timer = window.setTimeout(
        () => setFocusedKey((k) => (k === focusedKey ? null : k)),
        el ? 2200 : 0,
      )
    })
    return () => {
      cancelAnimationFrame(raf)
      if (timer !== undefined) window.clearTimeout(timer)
    }
  }, [focusedKey])

  // Which chart is maximized, as a URL param — same vocabulary as `?chart=`, so
  // a maximized chart is shareable and survives reload. Resolved by key at
  // render: a stale link (or a chart filtered out by the current branch/range)
  // resolves to nothing and simply shows no dialog.
  const [maximizedParam, setMaximizedParam] = useUrlState('max', '')
  const maximized = maximizedParam ? seriesByKey.get(maximizedParam) : undefined
  const expandMetric = (seriesKey: string) => {
    // 'push' so Back closes the dialog — the same precedent focusMetric sets,
    // and the behaviour a Back press means once something modal is open
    setMaximizedParam(seriesKey, 'push')
  }
  const closeMaximized = () => setMaximizedParam('')
  // Return focus to the expand button that opened the dialog, rather than
  // dropping the keyboard user at the top of the document.
  //
  // Keyed on the param clearing rather than done in the close handler, because
  // the dialog also closes via Back (popstate updates the param without going
  // through any handler) — an effect covers every route out. Deferred a frame
  // so it lands after the dialog's own focus restoration.
  const previousMaximized = useRef('')
  useEffect(() => {
    const justClosed = previousMaximized.current && !maximizedParam
    const key = previousMaximized.current
    previousMaximized.current = maximizedParam
    if (!justClosed) return undefined
    const raf = requestAnimationFrame(() => {
      const card = document.getElementById(chartDomId(key))
      card?.querySelector<HTMLButtonElement>('button[aria-label^="Expand "]')?.focus()
    })
    return () => cancelAnimationFrame(raf)
  }, [maximizedParam])

  const regressionsByGroup = useMemo(() => {
    const counts = new Map<TrendGroup, number>()
    for (const entry of drift.active) {
      if (entry.direction !== 'regression') continue
      const group = groupById.get(entry.seriesKey)
      if (group) counts.set(group, (counts.get(group) ?? 0) + 1)
    }
    return counts
  }, [drift.active, groupById])
  // Drift per series (for flagging the chart card itself). A series can drift
  // on more than one branch; keep the worst so the card shows the biggest move,
  // regressions winning over improvements.
  const driftBySeries = useMemo(() => worstBySeries(drift.active), [drift.active])
  // Every series' baseline, flagged or not — the charts draw an overlay from this
  // so the reference lines don't appear and disappear as metrics cross the
  // threshold. Badge, card tint and the ack menu still key off `drift.active`.
  const baselineBySeries = useMemo(() => worstBySeries(drift.all), [drift.all])
  // Silenced/snoozed per series — the card keeps a muted "acknowledged" marker
  // with an Un-ack, so you can reverse it without opening the feed. Active
  // drift takes precedence, so drop any series that's also active.
  const silencedBySeries = useMemo(() => {
    const map = worstBySeries(drift.silenced)
    for (const key of driftBySeries.keys()) map.delete(key)
    return map
  }, [drift.silenced, driftBySeries])

  return (
    <>
      <style dangerouslySetInnerHTML={{__html: FOCUS_PULSE_CSS}} />
      <VStack padding={5} xstyle={styles.page}>
        <VStack xstyle={styles.container}>
          <VStack gap={5}>
            <HStack align="start" justify="between" gap={3}>
              <HStack align="center" gap={2}>
                <Text weight="semibold" as="div">
                  Studio performance trends
                </Text>
                <ToggleButton
                  size="sm"
                  icon={<Icon icon={HelpCircleIcon} />}
                  label="How to read this"
                  isPressed={showHelp}
                  onPressedChange={setShowHelp}
                >
                  How to read this
                </ToggleButton>
              </HStack>
              <HStack align="center" gap={2} xstyle={styles.noShrink}>
                {/* Data source is a debug affordance: always available in dev,
                    but in prod it only appears once a demo is active (via the
                    ?source= param) so it's a quiet way back to live, not chrome
                    normal users ever see. Kept small and subtle either way. */}
                {(import.meta.env.DEV || source !== 'live') && (
                  <Selector
                    size="sm"
                    label="Data source"
                    isLabelHidden
                    value={source}
                    options={[
                      {value: 'live', label: 'Live data'},
                      ...DEBUG_SOURCES.map((debugSource) => ({
                        value: debugSource,
                        label: `Debug: ${debugSource}`,
                      })),
                    ]}
                    onChange={(next) => setSourceParam(next ?? 'live')}
                  />
                )}
                <BranchPicker
                  branches={branches}
                  selected={selectedBranches}
                  onToggle={toggleBranch}
                />
                <Selector
                  label="Time range"
                  isLabelHidden
                  value={rangeParam}
                  options={RANGES.map((range) => ({
                    value: String(range.days ?? 'all'),
                    label: range.label,
                  }))}
                  onChange={(next) => setRangeParam(next ?? '90')}
                />
              </HStack>
            </HStack>

            <SqrlBanner source={source} rangeDays={rangeDays} tags={tags} />

            {/* How-to-read is opt-in — returning viewers don't need the wall
                of text, first-timers are one click away */}
            {showHelp && (
              <Card variant={CARD_VARIANT.primary} padding={3}>
                <VStack gap={3}>
                  <Text type="supporting" color="secondary" as="div">
                    One benchmark run per day of the studio built from <code>main</code>, measured
                    against a local API mock (no network, no real project); see{' '}
                    <code>perf/bench</code>. Each chart tracks one metric over time. Click anywhere
                    in a chart to open the nearest run, with links to the PR, commit, and CI run.
                  </Text>
                  <Text type="supporting" color="secondary" as="div">
                    Because the CI machine varies day to day, absolute numbers depend on the host:
                    before trusting a spike, check the host calibration in the Calibration tab. If
                    it spikes on the same day, suspect the runner, not the studio. Flat lines are
                    the goal; the ⓘ on each chart explains what it measures.
                  </Text>
                  <Text type="supporting" color="secondary" as="div">
                    The SQRL banner at the top is one score across the metrics below, where higher
                    is better and 100 is late June 2026. Each input counts as its late-June value
                    divided by today's, so any metric getting faster or lighter raises it. A
                    week-to-week move under about 7 points is noise. See{' '}
                    <code>dev/radar/sqrl/README.md</code>.
                  </Text>
                </VStack>
              </Card>
            )}

            {error && (
              <Card variant={CARD_VARIANT.critical} padding={3}>
                <Text type="supporting" as="div">
                  Couldn't load benchmark runs: {error}. Reload the page to try again.
                </Text>
              </Card>
            )}
            {loading && (
              <HStack align="center" justify="center" padding={6}>
                <Spinner shade="subtle" />
              </HStack>
            )}
            {!error && !loading && series.length === 0 && (
              <Card variant={CARD_VARIANT.transparent} padding={5}>
                <Text type="supporting" color="secondary" as="div">
                  No benchmark runs in this range. Try a longer range, or wait for the daily
                  benchmark (one run per day from main).
                </Text>
              </Card>
            )}

            {/* The one always-pinned signal: what needs attention right now.
                Silent when everything is steady and unacked. */}
            <DriftFeed drift={drift} showBranch={showBranch} onFocusMetric={focusMetric} />

            {/* Metric groups behind tabs so the page isn't one long scroll.
                Each tab badges its count of active regressions (same drift
                state as the feed, so they always agree). */}
            {activeTab && (
              <VStack gap={3}>
                <TabList
                  role="tablist"
                  value={activeTab.id}
                  onChange={(id) => {
                    setTabParam(id)
                    // Don't let a focused chart from another tab linger
                    // in shareable URLs once the user navigates away
                    if (chartParam && groupById.get(chartParam) !== id) setChartParam('')
                  }}
                >
                  {tabs.map((tab) => {
                    const count = regressionsByGroup.get(tab.id) ?? 0
                    return (
                      <Tab
                        key={tab.id}
                        value={tab.id}
                        panelId={`group-panel-${tab.id}`}
                        icon={<Icon icon={GROUP_ICONS[tab.id]} />}
                        label={tab.title}
                        endContent={
                          count > 0 ? (
                            <Badge
                              variant="warning"
                              label={
                                <span
                                  aria-label={`${count} metric${count === 1 ? '' : 's'} to review`}
                                >
                                  {count}
                                </span>
                              }
                            />
                          ) : undefined
                        }
                      />
                    )
                  })}
                </TabList>
                <div
                  role="tabpanel"
                  id={`group-panel-${activeTab.id}`}
                  aria-label={activeTab.title}
                >
                  <VStack gap={3}>
                    <Text type="supporting" color="secondary" as="div">
                      {activeTab.description}
                    </Text>
                    {activeTab.id === 'engine' ? (
                      <EngineConfidencePanel
                        runs={engineRunsInRange}
                        series={engineSeries}
                        detail={engineRunsInRange.length > 0 ? engineDetail : null}
                        loading={engineLoading}
                        error={engineError}
                        tags={tags}
                        cardId={chartDomId}
                        focusedKey={focusedKey}
                      />
                    ) : activeTab.id === 'soak' ? (
                      <SoakPanel
                        slopes={soakSlopes}
                        endValues={soakEndValues}
                        latest={latestSoak}
                        layers={layers}
                        tags={tags}
                        onExpand={expandMetric}
                      />
                    ) : activeTab.id === 'settle' ? (
                      <SettlePanel
                        series={series.filter((entry) => entry.group === 'settle')}
                        driftBySeries={driftBySeries}
                        silencedBySeries={silencedBySeries}
                        baselineBySeries={baselineBySeries}
                        drift={drift}
                        focusedKey={focusedKey}
                        onFocusMetric={focusMetric}
                        layers={layers}
                        tags={tags}
                        onExpand={expandMetric}
                        view={settleViewParam}
                        onViewChange={setSettleViewParam}
                        chartKey={chartParam}
                        onLeaveChart={() => setChartParam('')}
                      />
                    ) : activeTab.id === 'styles' ? (
                      <StylesPanel
                        series={styleSeries}
                        aggregate={visibleAggregate}
                        driftBySeries={driftBySeries}
                        silencedBySeries={silencedBySeries}
                        baselineBySeries={baselineBySeries}
                        drift={drift}
                        focusedKey={focusedKey}
                        onFocusMetric={focusMetric}
                        layers={layers}
                        tags={tags}
                        onExpand={expandMetric}
                        view={stylesViewParam}
                        onViewChange={setStylesViewParam}
                        chartKey={chartParam}
                        onLeaveChart={() => setChartParam('')}
                      />
                    ) : activeTab.id === 'vitals' || activeTab.id === 'navigation' ? (
                      metricSections.length === 0 ? (
                        <EmptyGroup>
                          {activeTab.id === 'vitals'
                            ? 'No Web Vitals data in this range — try a longer range.'
                            : 'No soft-navigation data in this range — try a longer range.'}
                        </EmptyGroup>
                      ) : (
                        // The extra top padding separates the first section
                        // header from the tab description it would otherwise hug.
                        <VStack gap={6} paddingBlockStart={3}>
                          {metricSections.map((section) => (
                            <VStack key={section.vital} gap={5}>
                              <HStack align="center" gap={2}>
                                <Text type="supporting" weight="semibold" as="div">
                                  {section.vital}
                                </Text>
                                {section.name && (
                                  <Text type="supporting" color="secondary" as="div">
                                    {section.name}
                                  </Text>
                                )}
                              </HStack>
                              <ChartGrid
                                layers={layers}
                                series={section.series}
                                driftBySeries={driftBySeries}
                                silencedBySeries={silencedBySeries}
                                baselineBySeries={baselineBySeries}
                                drift={drift}
                                focusedKey={focusedKey}
                                onFocusMetric={focusMetric}
                                tags={tags}
                                onExpand={expandMetric}
                              />
                            </VStack>
                          ))}
                        </VStack>
                      )
                    ) : (
                      <ChartGrid
                        layers={layers}
                        series={
                          activeTab.id === 'environment'
                            ? calibrationHasPoints
                              ? environmentSeries
                              : []
                            : series.filter((entry) => entry.group === activeTab.id)
                        }
                        emptyMessage={`No ${activeTab.title.toLowerCase()} data in this range — try a longer range.`}
                        driftBySeries={driftBySeries}
                        silencedBySeries={silencedBySeries}
                        baselineBySeries={baselineBySeries}
                        drift={drift}
                        focusedKey={focusedKey}
                        onFocusMetric={focusMetric}
                        tags={tags}
                        onExpand={expandMetric}
                      />
                    )}
                  </VStack>
                </div>
              </VStack>
            )}
          </VStack>
        </VStack>
      </VStack>
      {/* The maximized chart. Rendered last, outside the scroll container: it's
          a Dialog, and it gets the same per-series drift/baseline/ack props the
          grid card gets, so maximizing is always a superset of the card and
          never a downgrade. */}
      {maximized && (
        <MaximizedChartDialog
          series={maximized}
          drift={driftBySeries.get(maximized.key)}
          silenced={silencedBySeries.get(maximized.key)}
          baseline={baselineBySeries.get(maximized.key)}
          layers={layers}
          tags={tags}
          onAck={(state) => {
            const entry = driftBySeries.get(maximized.key)
            if (entry) drift.ack(entry, state)
          }}
          onUnack={() => {
            const entry = silencedBySeries.get(maximized.key)
            if (entry) drift.clear(entry)
          }}
          onClose={closeMaximized}
        />
      )}
    </>
  )
}

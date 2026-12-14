import {Badge} from '@astryxdesign/core/Badge'
import {Button} from '@astryxdesign/core/Button'
import {Card} from '@astryxdesign/core/Card'
import {DropdownMenu} from '@astryxdesign/core/DropdownMenu'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import {LaunchIcon} from '@sanity/icons/Launch'
import * as stylex from '@stylexjs/stylex'
import {useState} from 'react'

import {CARD_VARIANT} from '../../ui/tones'
import {idSlug, SNOOZE_DAYS} from './acks'
import {formatValue} from './data'
import {baselineDetail, deltaLabel, type DriftResult, noiseLabel} from './drift'
import {backlinksFor} from './links'
import {type DriftState} from './useDriftState'

const styles = stylex.create({
  grow: {flexBasis: '0%', flexGrow: 1},
  plainLink: {textDecoration: 'none'},
})

function DriftRow(props: {
  entry: DriftResult
  showBranch: boolean
  acked: boolean
  onAck: (state: 'silenced' | 'snoozed' | 'fixed') => void
  onClear: () => void
  onFocus: () => void
}) {
  const {entry, showBranch, acked, onAck, onClear, onFocus} = props
  const worst = entry.baseline
  return (
    <HStack align="center" gap={2} wrap="wrap">
      <Badge
        variant={entry.direction === 'regression' ? 'error' : 'success'}
        label={
          // Arrow = which way the value moved; word = what that means for
          // the metric (a UI v5 share that fell is a "↓ regression")
          `${entry.baseline.delta > 0 ? '↑' : '↓'} ${entry.direction}`
        }
      />
      {/* The metric name navigates to its chart (one pushed history entry, so
          Back returns) — looks like a button, behaves like a link */}
      <Button
        variant="ghost"
        size="sm"
        onClick={onFocus}
        tooltip="Go to chart"
        label={entry.title}
      />
      {showBranch && (
        <Text type="supporting" color="secondary" as="div">
          ({entry.branch})
        </Text>
      )}
      <Text type="supporting" as="div">
        {deltaLabel(worst, entry.unit)}
      </Text>
      <Text size="xsm" color="secondary" as="div">
        {formatValue(worst.baseline, entry.unit)} → {formatValue(worst.recent, entry.unit)}
        {' · '}
        {baselineDetail(worst)}
        {' · '}
        {noiseLabel(worst)}
      </Text>
      {backlinksFor(entry.latest).map((link) => (
        <a
          key={link.href}
          {...stylex.props(styles.plainLink)}
          href={link.href}
          target="_blank"
          rel="noreferrer"
          aria-label={`${link.label} (opens in a new tab)`}
        >
          <Badge variant="info" icon={<Icon icon={LaunchIcon} />} label={link.label} />
        </a>
      ))}
      <div {...stylex.props(styles.grow)} />
      {acked ? (
        <Button variant="ghost" size="sm" label="Reopen" onClick={onClear} />
      ) : (
        <DropdownMenu
          // Slugged: series keys contain spaces/`·`, which are invalid in DOM
          // ids and split the aria-labelledby reference list
          id={`ack-${idSlug(`${entry.seriesKey}-${entry.branch}`)}`}
          button={{label: 'Acknowledge', variant: 'ghost', size: 'sm'}}
          items={[
            {label: 'Silence', onClick: () => onAck('silenced')},
            {label: `Snooze ${SNOOZE_DAYS} days`, onClick: () => onAck('snoozed')},
            // "Mark fixed" only for regressions — an improvement has nothing
            // to fix
            ...(entry.direction === 'regression'
              ? [{label: 'Mark fixed', onClick: () => onAck('fixed')}]
              : []),
          ]}
        />
      )}
    </HStack>
  )
}

/**
 * "Changes to review" — metrics whose recent window moved past the gate's
 * floors *and* past their own noise (see drift.ts). Regressions first;
 * entries can be silenced / snoozed / marked fixed (shared driftAck docs,
 * realtime, half-lived). Acked entries collapse into a reveal footer.
 * Renders nothing when everything is steady and unacked.
 */
export function DriftFeed(props: {
  drift: DriftState
  showBranch: boolean
  onFocusMetric: (seriesKey: string) => void
}) {
  const {drift, showBranch, onFocusMetric} = props
  const {active, silenced, regressionCount} = drift
  // Collapsed by default now that each tab carries its own review-count badge —
  // this bar is the roll-up you expand for the details (which metric, how much,
  // and the ack controls).
  const [expanded, setExpanded] = useState(false)
  const [showAcked, setShowAcked] = useState(false)

  if (active.length === 0 && silenced.length === 0) return null

  const summary =
    active.length === 0
      ? 'No changes to review'
      : regressionCount > 0
        ? `${regressionCount} metric${regressionCount === 1 ? '' : 's'} to review`
        : `${active.length} improvement${active.length === 1 ? '' : 's'}`

  return (
    <Card
      variant={
        active.length === 0
          ? CARD_VARIANT.default
          : regressionCount > 0
            ? CARD_VARIANT.caution
            : CARD_VARIANT.positive
      }
      padding={3}
    >
      <VStack gap={expanded ? 3 : 0}>
        {/* The whole header row is the expander */}
        <Button
          variant="ghost"
          size="sm"
          icon={<Icon icon={expanded ? ChevronDownIcon : ChevronRightIcon} />}
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          tooltip={expanded ? 'Collapse' : 'Expand'}
          label={summary}
        />

        {expanded && active.length > 0 && (
          <VStack gap={2}>
            {active.map((entry) => (
              <DriftRow
                key={`${entry.seriesKey}:${entry.branch}`}
                entry={entry}
                showBranch={showBranch}
                acked={false}
                onAck={(state) => drift.ack(entry, state)}
                onClear={() => drift.clear(entry)}
                onFocus={() => onFocusMetric(entry.seriesKey)}
              />
            ))}
          </VStack>
        )}
        {expanded && silenced.length > 0 && (
          <VStack gap={2}>
            <Button
              variant="ghost"
              label={
                showAcked
                  ? `Hide ${silenced.length} acknowledged`
                  : `Show ${silenced.length} acknowledged`
              }
              onClick={() => setShowAcked((v) => !v)}
            />
            {showAcked &&
              silenced.map((entry) => (
                <DriftRow
                  key={`${entry.seriesKey}:${entry.branch}`}
                  entry={entry}
                  showBranch={showBranch}
                  acked
                  onAck={(state) => drift.ack(entry, state)}
                  onClear={() => drift.clear(entry)}
                  onFocus={() => onFocusMetric(entry.seriesKey)}
                />
              ))}
          </VStack>
        )}
      </VStack>
    </Card>
  )
}

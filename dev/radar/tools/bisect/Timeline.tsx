import {Badge} from '@astryxdesign/core/Badge'
import {Button} from '@astryxdesign/core/Button'
import {Card} from '@astryxdesign/core/Card'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Link} from '@astryxdesign/core/Link'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import {CloseIcon} from '@sanity/icons/Close'
import {LaunchIcon} from '@sanity/icons/Launch'
import {PlayIcon} from '@sanity/icons/Play'
import {UndoIcon} from '@sanity/icons/Undo'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode, useMemo, useState} from 'react'

import {BADGE_VARIANT, type Tone} from '../../ui/tones'
import {commitUrl, compareUrl} from '../trends/links'
import {AuthorAvatar} from './AuthorAvatar'
import {
  type BisectCommit,
  type deriveBisectState,
  pickableShas,
  type TimelineEntry,
  type TimelineRole,
  type Verdict,
} from './bisect'
import {CommandChip, InstallChip} from './chips'
import {CommitCard} from './CommitCard'
import {type TagSlice} from './data'
import {IncludedIn} from './IncludedIn'
import {withReproPath} from './reproPath'
import {ResultCard} from './ResultCard'
import {type ResultAnnotations} from './sessions'
import {pluralize} from './text'

interface RowBadge {
  tone: Tone
  label: string
}

const TIMELINE_ROLE: Record<TimelineRole, RowBadge> = {
  current: {tone: 'primary', label: 'you are here'},
  good: {tone: 'positive', label: 'good'},
  bad: {tone: 'critical', label: 'bad'},
  skip: {tone: 'default', label: 'skipped'},
}

const GAP_ZONE: Record<'bad' | 'unknown' | 'good', RowBadge> = {
  bad: {tone: 'critical', label: 'bad'},
  unknown: {tone: 'default', label: 'untested'},
  good: {tone: 'positive', label: 'good'},
}

const styles = stylex.create({
  badgeColumn: {flexShrink: 0, width: 96},
  grow: {flex: '1 1 0%', minWidth: 0},
  spacer: {flex: 1},
})

/**
 * The session map, newest commit first: endpoints, bounds, visited commits,
 * with collapsed runs in between (labelled by what the bisect already
 * deduced about them, linking to the GitHub compare of the span). The commit
 * under test renders in place as the full interactive card — "you are here"
 * IS the next step — and the verdict renders in place the same way.
 *
 * Gaps expand in place to list their commits, and any listed or visited
 * commit can be picked for testing out of turn (see `pickableShas` for the
 * exclusions): it renders the same card as the proposed step, and its mark
 * joins the same log. The pick is local UI state — a mark reshapes the map, so a pick whose
 * row is no longer visible simply lapses instead of being synced.
 */
export function Timeline(props: {
  entries: TimelineEntry[]
  onMark: (sha: string, verdict: Verdict) => void
  onUndo?: () => void
  /** From the active state — shown on the current step's badge. */
  stepsLeft?: number
  /** Releases whose ancestry contains a commit — shown on every test card. */
  releasesFor: (sha: string) => TagSlice[]
  versionBySha?: Map<string, string>
  /** Session's repro path — every "Open test studio" link opens the preview build there. */
  reproPath?: string
  converged?: {
    state: Extract<ReturnType<typeof deriveBisectState>, {kind: 'converged'}>
    releases: TagSlice[]
    /** Releases-only session — the suspects are untested by design, not unbuildable */
    releasesOnly?: boolean
    annotations: ResultAnnotations
    onAnnotate: (patch: ResultAnnotations) => void
    onContinue?: () => void
  }
}) {
  const {entries, onMark, onUndo, stepsLeft, releasesFor, versionBySha, reproPath, converged} =
    props
  const [expandedGaps, setExpandedGaps] = useState<ReadonlySet<string>>(() => new Set())
  const [pickedSha, setPickedSha] = useState<string>()

  // Only a commit with a visible row can stay picked. Marks reshape the map
  // (a gap that splits gets new keys and collapses), so derive the effective
  // pick from what is rendered rather than syncing state to the entries.
  const verdictSha = converged?.state.firstBad.sha
  const pickable = useMemo(
    () => pickableShas(entries, expandedGaps, {verdictSha}),
    [entries, expandedGaps, verdictSha],
  )
  const picked = pickedSha && pickable.has(pickedSha) ? pickedSha : undefined

  const toggleGap = (newestSha: string) => {
    setExpandedGaps((current) => {
      const next = new Set(current)
      if (next.has(newestSha)) next.delete(newestSha)
      else next.add(newestSha)
      return next
    })
  }
  const mark = (sha: string, verdict: Verdict) => {
    setPickedSha(undefined)
    onMark(sha, verdict)
  }
  const cancelPick = () => setPickedSha(undefined)

  const pickedCard = (commit: BisectCommit) => (
    <TestCard
      key={commit.sha}
      commit={commit}
      heading={{kind: 'picked', onCancel: cancelPick}}
      releasesFor={releasesFor}
      version={versionBySha?.get(commit.sha)}
      reproPath={reproPath}
      onMark={mark}
    />
  )

  return (
    <VStack gap={2}>
      <Text type="supporting" weight="semibold" as="div">
        Bisect timeline
      </Text>
      <VStack gap={1}>
        {entries.map((entry) => {
          if (entry.kind === 'gap') {
            const expanded = expandedGaps.has(entry.newestSha)
            return (
              <GapGroup
                key={`gap-${entry.newestSha}`}
                entry={entry}
                expanded={expanded}
                onToggle={() => toggleGap(entry.newestSha)}
              >
                {expanded &&
                  entry.commits.map((commit) =>
                    picked === commit.sha ? (
                      pickedCard(commit)
                    ) : (
                      <CommitRow
                        key={commit.sha}
                        commit={commit}
                        badge={GAP_ZONE[entry.zone]}
                        onPick={() => setPickedSha(commit.sha)}
                      />
                    ),
                  )}
              </GapGroup>
            )
          }
          const {commit} = entry
          if (picked === commit.sha) return pickedCard(commit)
          if (converged && commit.sha === converged.state.firstBad.sha) {
            return (
              <ResultCard
                key={commit.sha}
                state={converged.state}
                releases={converged.releases}
                releasesOnly={converged.releasesOnly}
                version={versionBySha?.get(commit.sha)}
                reproPath={reproPath}
                annotations={converged.annotations}
                onAnnotate={converged.onAnnotate}
                onContinue={converged.onContinue}
                onUndo={onUndo}
              />
            )
          }
          if (entry.role === 'current') {
            return (
              <TestCard
                key={commit.sha}
                commit={commit}
                heading={{kind: 'next', stepsLeft, onUndo}}
                releasesFor={releasesFor}
                version={versionBySha?.get(commit.sha)}
                reproPath={reproPath}
                onMark={mark}
              />
            )
          }
          return (
            <CommitRow
              key={commit.sha}
              commit={commit}
              badge={TIMELINE_ROLE[entry.role]}
              onPick={pickable.has(commit.sha) ? () => setPickedSha(commit.sha) : undefined}
            />
          )
        })}
      </VStack>
    </VStack>
  )
}

/** A collapsed run: the toggle row, then (when expanded) its commits, inset. */
function GapGroup(props: {
  entry: Extract<TimelineEntry, {kind: 'gap'}>
  expanded: boolean
  onToggle: () => void
  children?: ReactNode
}) {
  const {entry, expanded, onToggle, children} = props
  return (
    <VStack gap={1}>
      <Card padding={2}>
        <HStack align="center" gap={2}>
          <div {...stylex.props(styles.badgeColumn)}>
            <Badge
              variant={BADGE_VARIANT[GAP_ZONE[entry.zone].tone]}
              label={GAP_ZONE[entry.zone].label}
            />
          </div>
          <Button
            variant="ghost"
            size="sm"
            icon={<Icon icon={expanded ? ChevronDownIcon : ChevronRightIcon} />}
            label={pluralize(entry.count, 'commit')}
            aria-expanded={expanded}
            onClick={onToggle}
          />
          <div {...stylex.props(styles.spacer)} />
          <Text type="supporting" color="secondary" as="div">
            <Link href={compareUrl(entry.baseSha, entry.newestSha)} isExternalLink type="inherit">
              Compare on GitHub
            </Link>
          </Text>
        </HStack>
      </Card>
      {expanded && (
        <VStack paddingInlineStart={5}>
          <VStack gap={1}>{children}</VStack>
        </VStack>
      )}
    </VStack>
  )
}

/**
 * The interactive card for one commit: open its preview build at the repro
 * path, checkout/install chips, and the good/bad/skip verdict. Rendered for
 * the proposed step and for any commit picked out of turn — same card, the
 * heading is the only difference.
 */
function TestCard(props: {
  commit: BisectCommit
  heading:
    | {kind: 'next'; stepsLeft?: number; onUndo?: () => void}
    | {kind: 'picked'; onCancel: () => void}
  releasesFor: (sha: string) => TagSlice[]
  version?: string
  reproPath?: string
  onMark: (sha: string, verdict: Verdict) => void
}) {
  const {commit, heading, releasesFor, version, reproPath, onMark} = props
  // Walks every tag's ancestry — memoized per commit, not per timeline render
  const releases = useMemo(() => releasesFor(commit.sha), [releasesFor, commit.sha])
  const headingText =
    heading.kind === 'picked'
      ? `Testing ${commit.sha.slice(0, 7)} out of turn`
      : heading.stepsLeft === undefined
        ? 'Next commit to test'
        : `Next commit to test (${pluralize(heading.stepsLeft, 'commit')} left)`
  return (
    <CommitCard
      commit={commit}
      tone="primary"
      heading={
        <HStack align="center" gap={2}>
          <Text type="supporting" weight="semibold" as="div">
            {headingText}
          </Text>
          <div {...stylex.props(styles.spacer)} />
          {heading.kind === 'picked' ? (
            <Button variant="ghost" size="sm" label="Cancel" onClick={heading.onCancel} />
          ) : (
            heading.onUndo && (
              <Button
                variant="ghost"
                size="sm"
                icon={<Icon icon={UndoIcon} />}
                label="Undo previous mark"
                onClick={heading.onUndo}
              />
            )
          )}
        </HStack>
      }
    >
      <IncludedIn releases={releases} />
      {!commit.testStudioUrl && (
        <Text type="supporting" color="secondary" as="div">
          No preview build for this commit — test it from a checkout instead.
        </Text>
      )}
      <HStack align="center" gap={3} wrap="wrap">
        {commit.testStudioUrl && (
          <Button
            href={withReproPath(commit.testStudioUrl, reproPath)}
            target="_blank"
            rel="noreferrer"
            label="Open test studio (opens in a new tab)"
            variant="primary"
            icon={<Icon icon={LaunchIcon} />}
          >
            Open test studio
          </Button>
        )}
        <CommandChip command={`git checkout ${commit.sha.slice(0, 10)}`} />
        {version && <InstallChip version={version} />}
        <div {...stylex.props(styles.spacer)} />
        <HStack align="center" gap={2}>
          <Text type="supporting" as="div">
            Mark as
          </Text>
          <Button
            variant="secondary"
            icon={<Icon icon={CheckmarkIcon} />}
            label="Good"
            onClick={() => onMark(commit.sha, 'good')}
          />
          <Button
            variant="destructive"
            icon={<Icon icon={CloseIcon} />}
            label="Bad"
            onClick={() => onMark(commit.sha, 'bad')}
          />
          <Button variant="secondary" label="Skip" onClick={() => onMark(commit.sha, 'skip')} />
        </HStack>
      </HStack>
    </CommitCard>
  )
}

function CommitRow(props: {commit: BisectCommit; badge: RowBadge; onPick?: () => void}) {
  const {commit, badge, onPick} = props
  return (
    <Card padding={2}>
      <HStack align="center" gap={2}>
        <div {...stylex.props(styles.badgeColumn)}>
          <Badge variant={BADGE_VARIANT[badge.tone]} label={badge.label} />
        </div>
        <AuthorAvatar
          name={commit.authorName}
          email={commit.authorEmail}
          login={commit.authorLogin}
          avatarUrl={commit.authorAvatarUrl}
        />
        <Text type="supporting" as="div">
          <Link href={commitUrl(commit.sha)} isExternalLink type="inherit">
            <code>{commit.sha.slice(0, 7)}</code>
          </Link>
        </Text>
        <div {...stylex.props(styles.grow)}>
          <Text type="supporting" color="secondary" maxLines={1} as="div">
            <Link href={commitUrl(commit.sha)} isExternalLink type="inherit">
              {commit.subject}
            </Link>
          </Text>
        </div>
        {onPick && (
          <Button
            variant="ghost"
            size="sm"
            icon={<Icon icon={PlayIcon} />}
            label={`Test ${commit.sha.slice(0, 7)}`}
            onClick={onPick}
          >
            Test
          </Button>
        )}
      </HStack>
    </Card>
  )
}

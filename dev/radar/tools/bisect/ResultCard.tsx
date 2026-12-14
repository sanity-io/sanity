import {Badge} from '@astryxdesign/core/Badge'
import {Button} from '@astryxdesign/core/Button'
import {Card} from '@astryxdesign/core/Card'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Link} from '@astryxdesign/core/Link'
import {Text} from '@astryxdesign/core/Text'
import {TextArea} from '@astryxdesign/core/TextArea'
import {VStack} from '@astryxdesign/core/VStack'
import {LaunchIcon} from '@sanity/icons/Launch'
import {UndoIcon} from '@sanity/icons/Undo'
import * as stylex from '@stylexjs/stylex'
import {useState} from 'react'

import {BADGE_VARIANT, CARD_VARIANT, toneText} from '../../ui/tones'
import {commitUrl, compareUrl} from '../trends/links'
import {type deriveBisectState} from './bisect'
import {CommandChip, InstallChip} from './chips'
import {CommitCard} from './CommitCard'
import {type TagSlice} from './data'
import {IncludedIn} from './IncludedIn'
import {withReproPath} from './reproPath'
import {type ResultAnnotations} from './sessions'
import {SEVERITIES, SEVERITY_LABEL, SEVERITY_TONE} from './severity'
import {pluralize} from './text'

const styles = stylex.create({
  notes: {flex: '1 1 0%', minWidth: 220},
  spacer: {flex: 1},
  stretch: {alignItems: 'stretch'},
})

/**
 * The verdict, rendered in place in the timeline: the first bad commit with
 * everything needed to act on it — reproduction (test studio, checkout,
 * install), classification (regression toggle, description), the suspect
 * range when the verdict is ambiguous, and the drill-down into it.
 */
export function ResultCard(props: {
  state: Extract<ReturnType<typeof deriveBisectState>, {kind: 'converged'}>
  releases: TagSlice[]
  /** Releases-only session — the suspects are untested by design, not unbuildable */
  releasesOnly?: boolean
  /** npm version if the first bad commit is itself a release */
  version?: string
  /** Session's repro path — the test studio link opens the preview build there */
  reproPath?: string
  annotations: ResultAnnotations
  onAnnotate: (patch: ResultAnnotations) => void
  /** Start a commit-granular session over the suspect range (releases-only drill-down) */
  onContinue?: () => void
  onUndo?: () => void
}) {
  const {
    state,
    releases,
    releasesOnly,
    version,
    reproPath,
    annotations,
    onAnnotate,
    onContinue,
    onUndo,
  } = props
  return (
    <CommitCard
      commit={state.firstBad}
      tone="critical"
      heading={
        <HStack align="center" gap={2}>
          <Badge variant="error" label="first bad commit" />
          <div {...stylex.props(styles.spacer)} />
          {onUndo && (
            <Button
              variant="ghost"
              size="sm"
              icon={<Icon icon={UndoIcon} />}
              label="Undo previous mark"
              onClick={onUndo}
            />
          )}
        </HStack>
      }
    >
      <IncludedIn releases={releases} />
      <HStack align="center" gap={3} wrap="wrap">
        {state.firstBad.testStudioUrl && (
          <Button
            href={withReproPath(state.firstBad.testStudioUrl, reproPath)}
            target="_blank"
            rel="noreferrer"
            label="Open test studio (opens in a new tab)"
            variant="primary"
            icon={<Icon icon={LaunchIcon} />}
          >
            Open test studio
          </Button>
        )}
        {/* A clean verdict spans a single commit — a compare link adds nothing */}
        {state.suspects.length > 0 && (
          <Button
            href={compareUrl(state.lastGood.sha, state.firstBad.sha)}
            target="_blank"
            rel="noreferrer"
            label="Compare on GitHub (opens in a new tab)"
            variant="secondary"
            icon={<Icon icon={LaunchIcon} />}
          >
            {`Compare ${state.lastGood.sha.slice(0, 7)}…${state.firstBad.sha.slice(0, 7)}`}
          </Button>
        )}
        <CommandChip command={`git checkout ${state.firstBad.sha.slice(0, 10)}`} />
        {version && <InstallChip version={version} />}
      </HStack>
      {/* stretch: the toggle matches the textarea's height */}
      <HStack gap={2} wrap="wrap" xstyle={styles.stretch}>
        <div {...stylex.props(styles.notes)}>
          <AnnotationField
            label="Describe the issue"
            placeholder="Describe the issue…"
            saved={annotations.description ?? ''}
            onSave={(description) => onAnnotate({description})}
          />
        </div>
        <Button
          variant={annotations.regression ? 'destructive' : 'secondary'}
          label={annotations.regression ? 'Unmark as regression' : 'Mark as regression'}
          onClick={() => onAnnotate({regression: !annotations.regression})}
        />
      </HStack>
      {/* About the verdict rather than the issue: why this commit, the fix,
          a workaround. Same save-on-blur as the description */}
      <AnnotationField
        label="Notes on the verdict"
        placeholder="Notes on the verdict — why this commit, the fix, a workaround…"
        saved={annotations.note ?? ''}
        onSave={(note) => onAnnotate({note})}
      />
      {/* How bad — only meaningful once it IS a regression. Clicking the
          selected step clears it, so an unrated regression stays possible */}
      {annotations.regression && (
        <HStack align="center" gap={2} wrap="wrap">
          <Text type="supporting" color="secondary" as="div" xstyle={toneText.critical}>
            Severity
          </Text>
          {SEVERITIES.map((severity) => {
            const selected = annotations.severity === severity
            return (
              <Button
                key={severity}
                variant={
                  selected && SEVERITY_TONE[severity] === 'critical'
                    ? 'destructive'
                    : selected
                      ? 'primary'
                      : 'secondary'
                }
                size="sm"
                label={SEVERITY_LABEL[severity]}
                aria-pressed={selected}
                onClick={() => onAnnotate({severity: selected ? '' : severity})}
              />
            )
          })}
        </HStack>
      )}
      {state.suspects.length > 0 && (
        <Card padding={3} variant={CARD_VARIANT.caution}>
          <VStack gap={3}>
            <Text type="supporting" weight="semibold" as="div">
              {/* Two different reasons the range stays untested: a releases-only
                  session never proposes non-release commits (most have builds —
                  the drill-down below tests them), while in a commit-granular
                  session the only leftovers are genuinely untestable ones */}
              {pluralize(state.suspects.length, 'commit')}{' '}
              {releasesOnly
                ? `shipped between these releases and ${state.suspects.length === 1 ? 'was' : 'were'} not individually tested`
                : 'between last good and first bad had no testable preview build (skipped or never built)'}{' '}
              — any of these could be the culprit:
            </Text>
            {state.suspects.map((suspect) => (
              <Text key={suspect.sha} type="supporting" as="div">
                <Link href={commitUrl(suspect.sha)} isExternalLink type="inherit">
                  <code>{suspect.sha.slice(0, 10)}</code> {suspect.subject}
                </Link>
              </Text>
            ))}
            {onContinue && (
              <HStack>
                <Button
                  variant="primary"
                  label="Bisect these commits in a new session"
                  onClick={onContinue}
                />
              </HStack>
            )}
          </VStack>
        </Card>
      )}
    </CommitCard>
  )
}

/**
 * A multi-line text field that keeps its own draft and saves it when it loses focus, if it changed,
 * like the `defaultValue` + `onBlur` textareas it replaces.
 */
function AnnotationField(props: {
  label: string
  placeholder: string
  saved: string
  onSave: (value: string) => void
}) {
  const {label, placeholder, saved, onSave} = props
  const [draft, setDraft] = useState(saved)
  return (
    <TextArea
      label={label}
      isLabelHidden
      rows={2}
      placeholder={placeholder}
      value={draft}
      onChange={setDraft}
      onBlur={() => {
        const value = draft.trim()
        if (value !== saved) onSave(value)
      }}
    />
  )
}

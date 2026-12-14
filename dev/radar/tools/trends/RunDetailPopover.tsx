import {Badge} from '@astryxdesign/core/Badge'
import {Button} from '@astryxdesign/core/Button'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {IconButton} from '@astryxdesign/core/IconButton'
import {Popover} from '@astryxdesign/core/Popover'
import {Text} from '@astryxdesign/core/Text'
import {Tooltip} from '@astryxdesign/core/Tooltip'
import {VStack} from '@astryxdesign/core/VStack'
import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {CloseIcon} from '@sanity/icons/Close'
import {CopyIcon} from '@sanity/icons/Copy'
import {LaunchIcon} from '@sanity/icons/Launch'
import {RobotIcon} from '@sanity/icons/Robot'
import * as stylex from '@stylexjs/stylex'
import {useEffect, useMemo, useRef, useState} from 'react'
import {useIntentLink} from 'sanity/router'

import {
  CALIBRATION_EXPLAINER,
  formatValue,
  INP_MIN_INTERACTIONS,
  releaseContextAt,
  type TrendPoint,
  type TrendSeries,
  type TrendTag,
} from './data'
import {buildInvestigationPrompt} from './investigationPrompt'
import {abDispatchCommand, backlinksFor, compareUrl, sourceFileUrl} from './links'

const styles = stylex.create({
  content: {maxWidth: '92vw', width: 320},
  grow: {flexBasis: '0%', flexGrow: 1},
  footer: {
    borderTopColor: semantic['--sanity-color-surface-default-border'],
    borderTopStyle: 'solid',
    borderTopWidth: 1,
  },
})

const FULL_SHA = /^[0-9a-f]{40}$/i

type CopyState = 'idle' | 'copied' | 'failed'

/**
 * Clipboard write with feedback that lives on the button itself (label + icon
 * flip) rather than a toast — the popover is small enough that the change is
 * right under the cursor, and a failure is just as visible. Resets after 2s.
 */
function useCopyFeedback(): {state: CopyState; copy: (text: string) => void} {
  const [state, setState] = useState<CopyState>('idle')
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(resetTimer.current), [])
  const copy = (text: string) => {
    const finish = (next: 'copied' | 'failed') => {
      setState(next)
      clearTimeout(resetTimer.current)
      resetTimer.current = setTimeout(() => setState('idle'), 2000)
    }
    // navigator.clipboard is undefined outside secure contexts, where the
    // call would throw synchronously instead of rejecting
    try {
      navigator.clipboard.writeText(text).then(
        () => finish('copied'),
        () => finish('failed'),
      )
    } catch {
      finish('failed')
    }
  }
  return {state, copy}
}

/**
 * Details for one run, shown in a popover anchored at the clicked point.
 * Summarizes the value, gathers every backlink (PR / commit / CI run) in one
 * place, and offers a jump to the raw benchRun document — more useful than
 * navigating straight to the document, and it works regardless of studio
 * routing quirks. A popover (not a modal dialog) keeps the panel hugging its
 * content and sitting next to the dot it describes.
 */
export function RunDetailPopover(props: {
  series: TrendSeries
  point: TrendPoint
  /** The nearest earlier point on the same line measuring a distinct commit. */
  previousPoint?: TrendPoint
  /** Stable main-branch release tags — for this run's release context. */
  tags?: TrendTag[]
  referenceElement: HTMLElement | null
  onClose: () => void
}) {
  const {series, point, previousPoint, tags = [], referenceElement, onClose} = props
  const {host} = point
  // Which releases this run sits between. Always stated when known, unlike the
  // hover tooltip's proximity-based row: "which release is this run's code in?"
  // is a question every run has an answer to. Meaningless on soak minute charts,
  // whose x-axis is elapsed minutes rather than a calendar date.
  // A release run measured the tagged commit itself, so it needs no bracket:
  // its value *is* that release's number. The bracket stays for ordinary runs,
  // where sitting between two releases is the strongest true statement.
  const releaseContext =
    series.xKind === 'minute' || point.releaseTag
      ? {}
      : releaseContextAt(tags, point.date.getTime())
  const measuredTag = series.xKind === 'minute' ? undefined : point.releaseTag
  const anchorRef = useMemo(() => ({current: referenceElement as HTMLElement}), [referenceElement])
  // "What landed between this point and the previous one?" — the GitHub
  // compare view answers it directly. Guarded by the full-sha shape so a
  // 'unknown' or malformed sha never builds a dead link.
  const compareHref =
    previousPoint && FULL_SHA.test(previousPoint.sha) && FULL_SHA.test(point.sha)
      ? compareUrl(previousPoint.sha, point.sha)
      : undefined
  const documentType = point.documentType ?? 'benchRun'
  const documentLink = useIntentLink({
    intent: 'edit',
    params: {id: point.runId, type: documentType},
  })
  // Two copy affordances share the previous point as `ab_from`: the bare
  // dispatch command (for someone who already knows what they suspect) and
  // the full investigation brief for a coding agent. Each keeps its own
  // feedback state so copying one never relabels the other.
  const abCopy = useCopyFeedback()
  const promptCopy = useCopyFeedback()
  // The bench workflow's ab_from/ab_to inputs require full shas, and GitHub
  // has no URL that prefills a workflow_dispatch form — so the affordance is
  // a copyable command, previous point as reference, this point as experiment
  const abCommand =
    documentType === 'benchRun' &&
    previousPoint &&
    FULL_SHA.test(previousPoint.sha) &&
    FULL_SHA.test(point.sha)
      ? abDispatchCommand(previousPoint.sha, point.sha)
      : undefined
  const backlinks = backlinksFor(point)
  // The scenario source *as it ran for this commit* — pinning to the run's sha
  // (not main) shows exactly the definition that produced this point, since
  // scenarios evolve over time. Omitted when the sha is unknown (local runs).
  const scenarioHref =
    series.sourceFile && point.sha !== 'unknown'
      ? sourceFileUrl(series.sourceFile, point.sha)
      : undefined
  const when =
    series.xKind === 'minute'
      ? `minute ${Math.round(point.date.getTime() / 60_000)} of the run`
      : point.date.toISOString().slice(0, 10)

  // The anchor is the clicked dot; without it there is nothing to point at
  if (!referenceElement) return null

  return (
    <Popover
      isOpen
      label={series.title}
      anchorRef={anchorRef}
      placement="above"
      padding={0}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose()
      }}
      content={
        <VStack padding={5} xstyle={styles.content}>
          <VStack gap={5}>
            {/* Header: series title as a quiet eyebrow, close button aligned */}
            <HStack align="start" gap={3}>
              <VStack paddingBlockStart={1} xstyle={styles.grow}>
                <Text type="label" color="secondary" maxLines={1} as="div">
                  {series.title}
                </Text>
              </VStack>
              <IconButton
                variant="ghost"
                size="sm"
                icon={<Icon icon={CloseIcon} />}
                label="Close"
                onClick={onClose}
              />
            </HStack>

            {/* The value is the headline; the when-line sits beneath it, and
                the percentiles read as a labelled stat row rather than a run-on */}
            <VStack gap={3}>
              <VStack gap={2}>
                <Text size="3xl" weight="semibold" as="div">
                  {formatValue(point.value, series.unit)}
                </Text>
                <Text type="supporting" color="secondary" as="div">
                  {when}
                </Text>
              </VStack>
              {(point.p75 !== undefined || point.p90 !== undefined) && (
                <HStack gap={5}>
                  <VStack gap={2}>
                    <Text size="xsm" color="secondary" as="div">
                      p75
                    </Text>
                    <Text type="supporting" as="div">
                      {formatValue(point.p75 ?? point.value, series.unit)}
                    </Text>
                  </VStack>
                  <VStack gap={2}>
                    <Text size="xsm" color="secondary" as="div">
                      p90
                    </Text>
                    <Text type="supporting" as="div">
                      {formatValue(point.p90 ?? point.value, series.unit)}
                    </Text>
                  </VStack>
                  {point.interactions !== undefined && (
                    <VStack gap={2}>
                      <Text size="xsm" color="secondary" as="div">
                        interactions
                      </Text>
                      <Text type="supporting" as="div">
                        {point.interactions}
                      </Text>
                    </VStack>
                  )}
                </HStack>
              )}
              {/* An INP from too few interactions is a weak estimate — say so
                  where the number is read, not in a separate chart */}
              {point.interactions !== undefined && point.interactions < INP_MIN_INTERACTIONS && (
                <Badge
                  variant="warning"
                  label={`Low confidence: only ${point.interactions} interactions (a reliable INP needs ${INP_MIN_INTERACTIONS})`}
                />
              )}
              {/* Style-migration points name the styled-components runtime the
                  page ran: a step that coincides with a version bump is the
                  library's output changing, not a migration */}
              {point.styledComponentsVersion && (
                <Text type="supporting" color="secondary" as="div">
                  styled-components {point.styledComponentsVersion} on this page
                </Text>
              )}
            </VStack>

            {/* Where this run sits in the release timeline. Stated for every
                run (not only ones next to a marker), because "is this before or
                after the release I care about?" is the question the markers
                raise and the popover is where it gets answered.

                Wording is careful: "released in" would claim commit containment,
                which a by-date bound does not establish — so it says "after" /
                "before", which is exactly what the dates support. */}
            {/* This run built and measured the release commit — the one case
                where a performance number attributes to a shipped version
                rather than to "main around then". Stated plainly, and
                deliberately distinct from the after/before bracket below. */}
            {measuredTag && (
              <VStack gap={2}>
                <Text size="xsm" weight="medium" color="secondary" as="div">
                  Release
                </Text>
                <HStack align="center" gap={2}>
                  <Text type="supporting" color="secondary" as="div">
                    released as
                  </Text>
                  <Text type="supporting" weight="semibold" as="div">
                    {measuredTag}
                  </Text>
                </HStack>
                <Text size="xsm" color="secondary" as="div">
                  This run measured the release commit.
                </Text>
              </VStack>
            )}

            {(releaseContext.previous || releaseContext.next) && (
              <VStack gap={2}>
                <Text size="xsm" weight="medium" color="secondary" as="div">
                  Release
                </Text>
                <VStack gap={2}>
                  {releaseContext.previous && (
                    <HStack align="center" gap={2}>
                      <Text type="supporting" color="secondary" as="div">
                        after
                      </Text>
                      <Text type="supporting" as="div">
                        {releaseContext.previous.tag}
                      </Text>
                      {releaseContext.previous.distTags?.includes('latest') && (
                        <Badge variant="info" label="latest" />
                      )}
                    </HStack>
                  )}
                  {releaseContext.next ? (
                    <HStack align="center" gap={2}>
                      <Text type="supporting" color="secondary" as="div">
                        before
                      </Text>
                      <Text type="supporting" as="div">
                        {releaseContext.next.tag}
                      </Text>
                    </HStack>
                  ) : (
                    // The common case for recent runs, and worth saying out
                    // loud: silence here would read as missing data
                    <Text type="supporting" color="secondary" as="div">
                      not yet released
                    </Text>
                  )}
                </VStack>
              </VStack>
            )}

            {/* The machine that produced this run — the context every absolute
                number depends on. cpuModel/image/browser exist on documents
                from Aug 2026 on; older runs show what they recorded. */}
            {(host || point.calibrationMs !== undefined) && (
              <VStack gap={2}>
                <Text size="xsm" weight="medium" color="secondary" as="div">
                  Host
                </Text>
                <VStack gap={2}>
                  {host?.cpuModel && (
                    <Text type="supporting" color="secondary" as="div">
                      {host.cpuModel}
                    </Text>
                  )}
                  {host && (host.os || host.cpus !== undefined || host.memGb !== undefined) && (
                    <Text type="supporting" color="secondary" as="div">
                      {[
                        host.os && (host.arch ? `${host.os}/${host.arch}` : host.os),
                        host.cpus !== undefined ? `${host.cpus} cores` : undefined,
                        host.memGb !== undefined ? `${host.memGb} GB RAM` : undefined,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </Text>
                  )}
                  {(host?.browserVersion || host?.nodeVersion) && (
                    <Text type="supporting" color="secondary" as="div">
                      {[
                        host.browserVersion ? `Chromium ${host.browserVersion}` : undefined,
                        host.nodeVersion ? `Node ${host.nodeVersion}` : undefined,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </Text>
                  )}
                  {(host?.imageOs || host?.imageVersion) && (
                    <Text type="supporting" color="secondary" as="div">
                      image {[host.imageOs, host.imageVersion].filter(Boolean).join(' ')}
                    </Text>
                  )}
                  {point.calibrationMs !== undefined && (
                    <Tooltip content={CALIBRATION_EXPLAINER}>
                      <HStack align="center" gap={2}>
                        <Text type="supporting" color="secondary" as="div">
                          calibration
                        </Text>
                        <Text type="supporting" as="div">
                          {formatValue(point.calibrationMs, 'ms')}
                        </Text>
                      </HStack>
                    </Tooltip>
                  )}
                </VStack>
              </VStack>
            )}

            {(backlinks.length > 0 || scenarioHref) && (
              <VStack gap={2}>
                <Text size="xsm" weight="medium" color="secondary" as="div">
                  Links
                </Text>
                <HStack gap={2} wrap="wrap">
                  {backlinks.map((link) => (
                    <Button
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      label={`${link.label} (opens in a new tab)`}
                      variant="secondary"
                      icon={<Icon icon={LaunchIcon} />}
                    >
                      {link.label}
                    </Button>
                  ))}
                  {scenarioHref && (
                    <Button
                      href={scenarioHref}
                      target="_blank"
                      rel="noreferrer"
                      label="Scenario source at this commit (opens in a new tab)"
                      variant="secondary"
                      icon={<Icon icon={LaunchIcon} />}
                    >
                      Scenario
                    </Button>
                  )}
                </HStack>
              </VStack>
            )}

            {compareHref && (
              <VStack gap={2}>
                <Text size="xsm" weight="medium" color="secondary" as="div">
                  Suspect a regression?
                </Text>
                <Button
                  href={compareHref}
                  target="_blank"
                  rel="noreferrer"
                  variant="secondary"
                  icon={<Icon icon={LaunchIcon} />}
                  label="GitHub compare view of the commits between the previous run's commit and this one (opens in a new tab)"
                >
                  Compare with previous run
                </Button>
                {/* The bare dispatch command — previous point as reference,
                    this point as experiment — for a human who knows what they
                    suspect and just wants the run going. The command doubles
                    as the tooltip so a denied clipboard is still recoverable. */}
                {abCommand && (
                  <Tooltip content={abCommand}>
                    <Button
                      variant="secondary"
                      icon={<Icon icon={abCopy.state === 'copied' ? CheckmarkIcon : CopyIcon} />}
                      label="Copy the gh command dispatching an A/B bench comparison of this commit against the previous run's commit"
                      onClick={() => abCopy.copy(abCommand)}
                    >
                      {abCopy.state === 'copied'
                        ? 'Copied — paste in a terminal'
                        : abCopy.state === 'failed'
                          ? 'Copy failed — command in tooltip'
                          : 'Copy A/B vs previous run'}
                    </Button>
                  </Tooltip>
                )}
                {/* A paste-ready brief for a coding agent: the full signal
                    (metric, both commits, delta, backlinks) plus the A/B
                    dispatch / bisect recipe from perf/bench/README.md */}
                {documentType === 'benchRun' && (
                  <Button
                    variant="secondary"
                    icon={<Icon icon={promptCopy.state === 'copied' ? CheckmarkIcon : RobotIcon} />}
                    label="Copy an investigation brief for a coding agent to the clipboard"
                    onClick={() =>
                      previousPoint &&
                      promptCopy.copy(buildInvestigationPrompt(series, point, previousPoint))
                    }
                  >
                    {promptCopy.state === 'copied'
                      ? 'Copied'
                      : promptCopy.state === 'failed'
                        ? 'Copy failed'
                        : 'Copy investigation prompt'}
                  </Button>
                )}
              </VStack>
            )}

            {/* Divider before the footer action so it reads as a distinct row */}
            <VStack paddingBlockStart={3} xstyle={styles.footer}>
              <HStack align="center" justify="between" gap={2}>
                <Badge variant="neutral" label={documentType} />
                <Button
                  href={documentLink.href}
                  onClick={(event) => {
                    documentLink.onClick?.(event)
                    onClose()
                  }}
                  variant="primary"
                  label="Open document"
                />
              </HStack>
            </VStack>
          </VStack>
        </VStack>
      }
    />
  )
}

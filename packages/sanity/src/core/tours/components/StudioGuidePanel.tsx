import {CheckmarkCircleIcon} from '@sanity/icons/CheckmarkCircle'
import {CircleIcon} from '@sanity/icons/Circle'
import {Box, Card, Flex, Stack, Text} from '@sanity/ui'
import {type CSSProperties, useEffect, useId, useRef, useState} from 'react'
import {createPortal} from 'react-dom'

import {Button} from '../../../ui-components/button/Button'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {findTourAnchor} from '../anchors'
import {
  GUIDE_PANEL_MARGIN,
  getGuidePanelSide,
  type GuidePanelSide,
  type TourRect,
} from '../cardPosition'
import {
  applyGuideChecks,
  clearGuideProgress,
  EMPTY_GUIDE_PROGRESS,
  type GuideProgress,
  markGuideStepDone,
  readGuideProgress,
  skipGuideStep,
  summarizeGuide,
  writeGuideProgress,
} from '../guideProgress'
import {markTourSeen} from '../seenState'
import {type StudioGuide, type StudioGuideStep} from '../types'

/** How often the guide runs its steps' checks while the panel is open, in milliseconds. */
export const GUIDE_POLL_INTERVAL_MS = 1000

/** Above Studio's own layers, like the tour overlay, but the panel covers only its own corner. */
const GUIDE_Z_INDEX = 100_000

const GUIDE_PANEL_WIDTH = 340

/** Room between the element and the highlight ring, in pixels. */
const RING_PADDING = 4

const PANEL_STYLE: CSSProperties = {
  position: 'fixed',
  bottom: GUIDE_PANEL_MARGIN,
  zIndex: GUIDE_Z_INDEX,
  width: GUIDE_PANEL_WIDTH,
  maxWidth: 'calc(100vw - 32px)',
  maxHeight: 'calc(100vh - 32px)',
  overflowY: 'auto',
}

const PANEL_SIDE_STYLES: Record<GuidePanelSide, CSSProperties> = {
  left: {...PANEL_STYLE, left: GUIDE_PANEL_MARGIN},
  right: {...PANEL_STYLE, right: GUIDE_PANEL_MARGIN},
}

const LIST_STYLE: CSSProperties = {listStyle: 'none', margin: 0, padding: 0}

const STATUS_LABEL_KEYS = {
  done: 'tours.guide.step.done',
  skipped: 'tours.guide.step.skipped',
  open: 'tours.guide.step.open',
} as const

/** @internal */
export interface StudioGuidePanelProps {
  guide: StudioGuide
  /** Called when the person closes the panel. Progress is kept. */
  onClose: () => void
}

function sameRect(a: TourRect | null, b: TourRect | null): boolean {
  if (a === b) return true
  if (!a || !b) return false
  return a.top === b.top && a.left === b.left && a.width === b.width && a.height === b.height
}

function findStepAnchor(step: StudioGuideStep | undefined): HTMLElement | null {
  for (const anchor of step?.anchors ?? []) {
    const element = findTourAnchor(anchor)
    if (element) return element
  }
  return null
}

/**
 * Follows the element of a step on screen, once a frame. `null` while the step has no element on
 * screen. Starts over when the step changes, so a ring never stays on the previous step's element.
 */
function useStepAnchorRect(step: StudioGuideStep | undefined): TourRect | null {
  // Kept with the id of the step it belongs to, so a new step never shows the previous step's rect
  const [state, setState] = useState<{stepId: string; rect: TourRect | null} | null>(null)

  useEffect(() => {
    if (!step?.anchors?.length) return undefined
    let frame = 0
    let previous: TourRect | null | undefined
    const tick = () => {
      const element = findStepAnchor(step)
      let next: TourRect | null = null
      if (element) {
        const {top, left, width, height} = element.getBoundingClientRect()
        next = {top, left, width, height}
      }
      if (previous === undefined || !sameRect(previous, next)) {
        previous = next
        setState({stepId: step.id, rect: next})
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [step])

  return state && state.stepId === step?.id ? state.rect : null
}

/**
 * Draws a ring around the element of the current step while it is on screen. The ring takes no
 * pointer events and nothing is dimmed, so Studio stays usable under and around it.
 */
function HighlightRing(props: {rect: TourRect | null; stepId: string | undefined}) {
  const {rect, stepId} = props
  if (!rect) return null
  return createPortal(
    <div
      aria-hidden="true"
      data-step-id={stepId}
      data-testid="studio-guide-highlight"
      style={{
        position: 'fixed',
        top: rect.top - RING_PADDING,
        left: rect.left - RING_PADDING,
        width: rect.width + RING_PADDING * 2,
        height: rect.height + RING_PADDING * 2,
        borderRadius: 6,
        boxShadow: '0 0 0 2px var(--card-focus-ring-color, #2276fc)',
        pointerEvents: 'none',
        zIndex: GUIDE_Z_INDEX - 1,
      }}
    />,
    document.body,
  )
}

/**
 * Runs a guide: a checklist docked in the bottom-right corner, or the bottom-left corner while the
 * current step's element would be under it. It is not modal and dims nothing, so the person keeps
 * working in Studio. About once a second it runs the steps' checks and ticks
 * the steps that are done, in any order. Progress is kept in localStorage, so closing the panel and
 * starting the guide again from the Tours menu resumes it.
 *
 * @internal
 */
export function StudioGuidePanel(props: StudioGuidePanelProps) {
  const {guide, onClose} = props
  const {t} = useTranslation()
  const titleId = useId()
  const [progress, setProgress] = useState<GuideProgress>(() => readGuideProgress(guide.id))
  const summary = summarizeGuide(guide, progress)
  const {complete, currentStep} = summary
  const anchorRect = useStepAnchorRect(currentStep)
  const panelRef = useRef<HTMLElement | null>(null)
  const [side, setSide] = useState<GuidePanelSide>('right')

  // Move to the other bottom corner while the current step's element would be under the panel
  useEffect(() => {
    const element = panelRef.current
    if (!element) return
    const {width, height} = element.getBoundingClientRect()
    setSide(
      getGuidePanelSide(
        anchorRect,
        {width, height},
        {width: window.innerWidth, height: window.innerHeight},
      ),
    )
  }, [anchorRect])

  // Run the checks while the panel is open. The interval stops when the panel closes.
  useEffect(() => {
    const check = () => {
      setProgress((current) =>
        applyGuideChecks(guide.steps, current, {location: window.location, document}),
      )
    }
    check()
    const timer = setInterval(check, GUIDE_POLL_INTERVAL_MS)
    return () => clearInterval(timer)
  }, [guide.steps])

  useEffect(() => {
    if (progress !== EMPTY_GUIDE_PROGRESS) writeGuideProgress(guide.id, progress)
  }, [guide.id, progress])

  useEffect(() => {
    if (complete) markTourSeen(guide.id)
  }, [complete, guide.id])

  const handleSkip = () => {
    if (currentStep) setProgress((current) => skipGuideStep(current, currentStep.id))
  }
  const handleMarkDone = () => {
    if (currentStep) setProgress((current) => markGuideStepDone(current, currentStep.id))
  }
  const handleStartOver = () => {
    clearGuideProgress(guide.id)
    setProgress(EMPTY_GUIDE_PROGRESS)
  }

  return (
    <>
      <HighlightRing rect={anchorRect} stepId={currentStep?.id} />
      {createPortal(
        <Card
          aria-labelledby={titleId}
          data-side={side}
          data-testid="studio-guide-panel"
          data-tour-id={guide.id}
          padding={4}
          as="section"
          radius={3}
          ref={panelRef}
          shadow={3}
          style={PANEL_SIDE_STYLES[side]}
        >
          <Stack gap={4}>
            <Stack gap={2}>
              <Text muted size={0} weight="medium">
                {t('tours.guide.label')}
              </Text>
              <Text id={titleId} size={1} weight="semibold">
                {t(guide.title)}
              </Text>
              <Text data-testid="studio-guide-progress" muted size={1}>
                {t('tours.guide.progress', {done: summary.doneCount, total: summary.total})}
              </Text>
            </Stack>
            <Stack as="ol" gap={3} style={LIST_STYLE}>
              {guide.steps.map((step) => (
                <GuideStepItem
                  current={step.id === currentStep?.id}
                  done={progress.done.includes(step.id)}
                  key={step.id}
                  onMarkDone={handleMarkDone}
                  onSkip={handleSkip}
                  skipped={progress.skipped.includes(step.id)}
                  step={step}
                />
              ))}
            </Stack>
            {complete ? (
              <Text data-testid="studio-guide-complete" muted size={1}>
                {t('tours.guide.complete')}
              </Text>
            ) : null}
            <Flex gap={2} justify="flex-end">
              <Button
                data-testid="studio-guide-start-over"
                mode="bleed"
                onClick={handleStartOver}
                text={t('tours.guide.action.start-over')}
              />
              <Button
                data-testid="studio-guide-close"
                mode="default"
                onClick={onClose}
                text={t('tours.guide.action.close')}
              />
            </Flex>
          </Stack>
        </Card>,
        document.body,
      )}
    </>
  )
}

function GuideStepItem(props: {
  current: boolean
  done: boolean
  onMarkDone: () => void
  onSkip: () => void
  skipped: boolean
  step: StudioGuideStep
}) {
  const {current, done, onMarkDone, onSkip, skipped, step} = props
  const {t} = useTranslation()
  const status = done ? 'done' : skipped ? 'skipped' : 'open'
  const Icon = done ? CheckmarkCircleIcon : CircleIcon

  return (
    <li
      aria-current={current ? 'step' : undefined}
      data-status={status}
      data-testid={`studio-guide-step-${step.id}`}
    >
      <Flex gap={2}>
        <Text
          aria-label={t(STATUS_LABEL_KEYS[status])}
          muted={!done}
          role="img"
          size={1}
          style={done ? {color: 'var(--card-badge-positive-icon-color)'} : undefined}
        >
          <Icon />
        </Text>
        <Stack flex={1} gap={3}>
          <Flex align="center" gap={2}>
            <Box flex={1}>
              <Text muted={!current} size={1} weight={current ? 'medium' : 'regular'}>
                {t(step.title)}
              </Text>
            </Box>
            {step.optional ? (
              <Text muted size={0}>
                {t('tours.guide.optional')}
              </Text>
            ) : null}
          </Flex>
          {current ? (
            <Stack gap={3}>
              <Text muted size={1}>
                {t(step.body)}
              </Text>
              {step.where ? (
                <Text data-testid="studio-guide-where" muted size={1}>
                  {t('tours.guide.where', {where: t(step.where)})}
                </Text>
              ) : null}
              <Flex gap={2}>
                {step.doneWhen ? null : (
                  <Button
                    data-testid="studio-guide-mark-done"
                    mode="ghost"
                    onClick={onMarkDone}
                    text={t('tours.guide.action.mark-done')}
                  />
                )}
                <Button
                  data-testid="studio-guide-skip"
                  mode="bleed"
                  onClick={onSkip}
                  text={t('tours.guide.action.skip-step')}
                />
              </Flex>
            </Stack>
          ) : null}
        </Stack>
      </Flex>
    </li>
  )
}

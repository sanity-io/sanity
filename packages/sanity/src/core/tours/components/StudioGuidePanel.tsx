import {CheckmarkCircleIcon} from '@sanity/icons/CheckmarkCircle'
import {CircleIcon} from '@sanity/icons/Circle'
import {Box, Card, Flex, Stack, Text} from '@sanity/ui'
import {type CSSProperties, type RefObject, useEffect, useId, useRef, useState} from 'react'
import {createPortal} from 'react-dom'

import {Button} from '../../../ui-components/button/Button'
import {useClient} from '../../hooks/useClient'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {VARIANTS_STUDIO_CLIENT_OPTIONS} from '../../variants/store/constants'
import {findTourAnchor} from '../anchors'
import {
  GUIDE_PANEL_MARGIN,
  getGuidePanelPlacement,
  type GuidePanelPlacement,
  type TourRect,
} from '../cardPosition'
import {
  applyGuideChecks,
  clearGuideProgress,
  confirmGuideSteps,
  EMPTY_GUIDE_PROGRESS,
  type GuideProgress,
  markGuideStepDone,
  readGuideProgress,
  skipGuideStep,
  summarizeGuide,
  writeGuideProgress,
} from '../guideProgress'
import {GuidePicture, isGuidePictureId} from '../pictures'
import {markTourSeen} from '../seenState'
import {type StudioGuide, type StudioGuideStep} from '../types'
import {StudioGuideCoach} from './StudioGuideCoach'

/** How often the guide runs its steps' checks while the panel is open, in milliseconds. */
export const GUIDE_POLL_INTERVAL_MS = 1000

/** How often a step's dataset check runs, while its screen check passes. It queries the dataset. */
export const GUIDE_CONFIRM_INTERVAL_MS = 3000

/** Above Studio's own layers, like the tour overlay, but the panel covers only its own corner. */
const GUIDE_Z_INDEX = 100_000

const GUIDE_PANEL_WIDTH = 340

/** Room between the element and the highlight ring, in pixels. */
const RING_PADDING = 4

const PANEL_STYLE: CSSProperties = {
  position: 'fixed',
  zIndex: GUIDE_Z_INDEX,
  width: GUIDE_PANEL_WIDTH,
  maxWidth: `calc(100vw - ${GUIDE_PANEL_MARGIN * 2}px)`,
  overflowY: 'auto',
}

/** What the panel keeps clear of, besides the current step's element: open menus, popovers and dialogs. */
const OVERLAY_SELECTOR = '[role="menu"], [role="listbox"], [role="dialog"], [data-ui="Popover"]'

/** The panel's top corners start below the navbar. */
const NAVBAR_SELECTOR = '[data-testid="studio-navbar"]'

function getPanelStyle(placement: GuidePanelPlacement, topInset: number): CSSProperties {
  const [vertical, horizontal] = placement.split('-') as ['top' | 'bottom', 'left' | 'right']
  const top = topInset + GUIDE_PANEL_MARGIN
  return {
    ...PANEL_STYLE,
    [horizontal]: GUIDE_PANEL_MARGIN,
    ...(vertical === 'top'
      ? {top, maxHeight: `calc(100vh - ${top + GUIDE_PANEL_MARGIN}px)`}
      : {
          bottom: GUIDE_PANEL_MARGIN,
          maxHeight: `calc(100vh - ${top + GUIDE_PANEL_MARGIN}px)`,
        }),
  }
}

function toRect(element: Element): TourRect {
  const {top, left, width, height} = element.getBoundingClientRect()
  return {top, left, width, height}
}

/** The open menus, popovers and dialogs on screen, other than the panel itself. */
function findOpenOverlays(panel: Element): TourRect[] {
  const rects: TourRect[] = []
  for (const element of document.querySelectorAll(OVERLAY_SELECTOR)) {
    if (panel.contains(element) || element.contains(panel)) continue
    // Closed overlays stay mounted under `display: none` or `[hidden]`, and measure 0 x 0
    const rect = toRect(element)
    if (rect.width > 0 && rect.height > 0) rects.push(rect)
  }
  return rects
}

/**
 * Where the panel docks: a corner clear of the current step's element and of any open menu,
 * popover or dialog. Measured once a frame, so it follows the person through Studio. Changes
 * state only when the corner or the navbar height changes.
 */
function useGuidePanelPlacement(
  panelRef: RefObject<HTMLElement | null>,
  step: StudioGuideStep | undefined,
): {placement: GuidePanelPlacement; topInset: number} {
  const [state, setState] = useState<{placement: GuidePanelPlacement; topInset: number}>({
    placement: 'bottom-right',
    topInset: 0,
  })

  useEffect(() => {
    let frame = 0
    const tick = () => {
      const panel = panelRef.current
      if (panel) {
        const anchor = findStepAnchor(step)
        const avoid = findOpenOverlays(panel)
        if (anchor) avoid.push(toRect(anchor))
        const navbar = document.querySelector(NAVBAR_SELECTOR)
        const topInset = navbar ? Math.round(navbar.getBoundingClientRect().bottom) : 0
        const {width, height} = panel.getBoundingClientRect()
        const placement = getGuidePanelPlacement(
          avoid,
          {width, height},
          {width: window.innerWidth, height: window.innerHeight},
          topInset,
        )
        setState((current) =>
          current.placement === placement && current.topInset === topInset
            ? current
            : {placement, topInset},
        )
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [panelRef, step])

  return state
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
 * Runs a guide: a checklist docked in a corner of the screen, bottom right by default. It moves to
 * another corner while the current step's element, or a menu, popover or dialog the person has
 * open, would be under it. It is not modal and dims nothing, so the person keeps working in Studio.
 * About once a second it runs the steps' checks and ticks the steps that are done, in any order. Progress is kept in localStorage, so closing the panel and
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
  const {placement, topInset} = useGuidePanelPlacement(panelRef, currentStep)
  // The step "Show me" is walking through. The panel steps aside while it runs.
  const [coachingStepId, setCoachingStepId] = useState<string | null>(null)
  const coachingStep = coachingStepId
    ? guide.steps.find((step) => step.id === coachingStepId)
    : undefined
  const handleCoachEnd = () => setCoachingStepId(null)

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

  // Steps whose screen check cannot prove them alone also check the dataset, less often
  const client = useClient(VARIANTS_STUDIO_CLIENT_OPTIONS)
  useEffect(() => {
    let cancelled = false
    let running = false
    const confirm = async () => {
      if (running) return
      running = true
      const confirmed = await confirmGuideSteps(guide.steps, progress, {
        client,
        location: window.location,
        document,
      })
      running = false
      if (cancelled || confirmed.length === 0) return
      setProgress((current) => confirmed.reduce(markGuideStepDone, current))
    }
    void confirm()
    const timer = setInterval(() => void confirm(), GUIDE_CONFIRM_INTERVAL_MS)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [client, guide.steps, progress])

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

  if (coachingStep) {
    return (
      <StudioGuideCoach
        key={coachingStep.id}
        onExit={handleCoachEnd}
        onFinish={handleCoachEnd}
        step={coachingStep}
      />
    )
  }

  return (
    <>
      <HighlightRing rect={anchorRect} stepId={currentStep?.id} />
      {createPortal(
        <Card
          aria-labelledby={titleId}
          data-placement={placement}
          data-testid="studio-guide-panel"
          data-tour-id={guide.id}
          padding={4}
          as="section"
          radius={3}
          ref={panelRef}
          shadow={3}
          style={getPanelStyle(placement, topInset)}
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
                  onShowMe={() => setCoachingStepId(step.id)}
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
  onShowMe: () => void
  onSkip: () => void
  skipped: boolean
  step: StudioGuideStep
}) {
  const {current, done, onMarkDone, onShowMe, onSkip, skipped, step} = props
  const picture = step.picture && isGuidePictureId(step.picture) ? step.picture : null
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
              {picture ? (
                <Box data-testid="studio-guide-picture">
                  <GuidePicture id={picture} />
                </Box>
              ) : null}
              <Text muted size={1}>
                {t(step.body)}
              </Text>
              {step.where ? (
                <Text data-testid="studio-guide-where" muted size={1}>
                  {t('tours.guide.where', {where: t(step.where)})}
                </Text>
              ) : null}
              <Flex gap={2}>
                {step.showMe?.length ? (
                  <Button
                    data-testid="studio-guide-show-me"
                    mode="default"
                    onClick={onShowMe}
                    text={t('tours.guide.action.show-me')}
                    tone="primary"
                  />
                ) : null}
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

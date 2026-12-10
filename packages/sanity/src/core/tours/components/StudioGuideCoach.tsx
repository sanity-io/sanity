import {Box, Card, Flex, Stack, Text} from '@sanity/ui'
import {type CSSProperties, useEffect, useId, useRef, useState} from 'react'
import {createPortal} from 'react-dom'

import {Button} from '../../../ui-components/button/Button'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {type TourRect} from '../cardPosition'
import {
  findFirstGuideTarget,
  findGuideTarget,
  getBeatIndexAfterStepDone,
  getCalloutLabelPosition,
  getCoachCardPosition,
  matchesGuideTarget,
  padRect,
  unionRects,
} from '../coach'
import {GuidePicture, isGuidePictureId} from '../pictures'
import {type StudioGuideBeat, type StudioGuideCheckContext, type StudioGuideStep} from '../types'

/**
 * The dim sits above Studio's panes and navbar (layer 100) and below its dialogs (layer 600) and
 * menus (from 1000 up). A dialog or menu the lit control opens comes up above the dim, with the
 * menus inside it, and stays usable: it is already a focused surface, and the ring shows where to
 * look inside it. The dim only draws: it never takes a click.
 */
const COACH_DIM_Z_INDEX = 500

/** The ring, the callout labels and the card sit above everything, dialogs included. */
const COACH_Z_INDEX = 100_000

/** Room around the lit element, in pixels. */
const HOLE_PADDING = 6

/** How often the coach checks whether a beat or the step is done, in milliseconds. */
const CHECK_INTERVAL_MS = 250

const COACH_CARD_WIDTH = 320

/** Used to place the card before it has been measured. */
const COACH_CARD_HEIGHT_GUESS = 220

const DIM_COLOR = 'rgba(0, 0, 0, 0.5)'

const NO_BEATS: StudioGuideBeat[] = []

interface Lit {
  hole: TourRect
  callouts: {rect: TourRect; label: string}[]
  /** Open menus, popovers and dialogs: the card keeps clear of them too. */
  overlays: TourRect[]
  /** What the step's other beats point at, on screen: the card does not hide what comes next. */
  others: TourRect[]
}

function sameRect(a: TourRect, b: TourRect): boolean {
  return a.top === b.top && a.left === b.left && a.width === b.width && a.height === b.height
}

function sameLit(a: Lit | null, b: Lit | null): boolean {
  if (a === b) return true
  if (!a || !b) return false
  if (!sameRect(a.hole, b.hole) || a.callouts.length !== b.callouts.length) return false
  if (a.overlays.length !== b.overlays.length || a.others.length !== b.others.length) return false
  if (!a.others.every((rect, index) => sameRect(rect, b.others[index]))) return false
  if (!a.overlays.every((rect, index) => sameRect(rect, b.overlays[index]))) return false
  return a.callouts.every(
    (callout, index) =>
      callout.label === b.callouts[index].label && sameRect(callout.rect, b.callouts[index].rect),
  )
}

function toRect(element: Element): TourRect {
  const {top, left, width, height} = element.getBoundingClientRect()
  return {top, left, width, height}
}

/**
 * The box of what an element draws: its text and its icons, not its layout box. A table cell or a
 * heading row is as wide as its column, so a label placed beside it would land far from the words
 * it names. Falls back to the layout box when the element draws nothing measurable.
 */
function toContentRect(element: Element): TourRect {
  const rects: DOMRect[] = []
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent?.trim()) continue
    const range = document.createRange()
    range.selectNodeContents(node)
    rects.push(...range.getClientRects())
  }
  for (const graphic of element.querySelectorAll('svg, img')) {
    rects.push(graphic.getBoundingClientRect())
  }
  const drawn = rects.filter((rect) => rect.width > 0 && rect.height > 0)
  if (drawn.length === 0) return toRect(element)
  const top = Math.min(...drawn.map((rect) => rect.top))
  const left = Math.min(...drawn.map((rect) => rect.left))
  const bottom = Math.max(...drawn.map((rect) => rect.bottom))
  const right = Math.max(...drawn.map((rect) => rect.right))
  return {top, left, width: right - left, height: bottom - top}
}

/** Studio's open menus, popovers and dialogs. Closed ones stay mounted, but measure 0 x 0. */
const OVERLAY_SELECTOR = '[role="menu"], [role="listbox"], [role="dialog"], [data-ui="Popover"]'

/** The open menus, popovers and dialogs on screen, other than the coach's own parts. */
function findOpenOverlays(): TourRect[] {
  const rects: TourRect[] = []
  for (const element of document.querySelectorAll(OVERLAY_SELECTOR)) {
    if (element.closest('[data-testid="studio-guide-coach"]')) continue
    const rect = toRect(element)
    if (rect.width > 0 && rect.height > 0) rects.push(rect)
  }
  return rects
}

function isOverlayOpen(): boolean {
  return findOpenOverlays().length > 0
}

function checkContext(): StudioGuideCheckContext {
  return {location: window.location, document}
}

function isInside(rect: TourRect, x: number, y: number): boolean {
  return (
    x >= rect.left && x <= rect.left + rect.width && y >= rect.top && y <= rect.top + rect.height
  )
}

/** @internal */
export interface StudioGuideCoachProps {
  step: StudioGuideStep
  /** Called when the person leaves "Show me" before the end. */
  onExit: () => void
  /** Called when the step is done, or the last beat is. */
  onFinish: () => void
}

/**
 * "Show me" for one guide step. It dims Studio and lights one thing at a time, with a card that
 * says what to do. On an action beat clicking the lit control moves on. On a surface beat the
 * whole area and its labelled parts are lit, and Next moves on. While the beat's target is not on
 * screen (a menu still opening, a pane not open yet), nothing is dimmed and the card says what to
 * do, so the person can get there.
 *
 * Studio is never blocked. A click anywhere else, while something is lit, goes through to Studio
 * and pauses "Show me": the dim and the card fold into a small "paused" card, and Resume picks up
 * at the same beat.
 *
 * It ends when the step's own check turns true, or after the last beat.
 *
 * @internal
 */
export function StudioGuideCoach(props: StudioGuideCoachProps) {
  const {step, onExit, onFinish} = props
  const beats = step.showMe ?? NO_BEATS
  const {t} = useTranslation()
  const titleId = useId()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [lit, setLit] = useState<Lit | null>(null)
  const litRef = useRef<Lit | null>(null)
  useEffect(() => {
    litRef.current = lit
  }, [lit])
  const [viewport, setViewport] = useState(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
  }))
  const cardRef = useRef<HTMLDivElement | null>(null)
  const [cardHeight, setCardHeight] = useState(COACH_CARD_HEIGHT_GUESS)
  const beat = beats[index]
  const isLast = index >= beats.length - 1

  const advance = () => {
    if (isLast) onFinish()
    else setIndex((current) => current + 1)
  }

  // Follow the beat's target and callouts, once a frame. State changes only when they move.
  useEffect(() => {
    if (!beat) return undefined
    let frame = 0
    // Unset until the beat's first frame, which always writes, so the previous beat's ring and
    // dim never stays up while this beat's target is not on screen yet
    let previous: Lit | null | undefined
    const tick = () => {
      const element = findFirstGuideTarget(beat.targets)
      let next: Lit | null = null
      if (element) {
        const callouts: Lit['callouts'] = []
        for (const callout of beat.callouts ?? []) {
          const calloutElement = findGuideTarget(callout.target)
          if (calloutElement) {
            callouts.push({rect: toContentRect(calloutElement), label: callout.label})
          }
        }
        // A surface is lit together with its labelled parts, so every part named is in the light
        const area =
          beat.kind === 'surface' && callouts.length > 0
            ? unionRects([toRect(element), ...callouts.map((callout) => callout.rect)])
            : toRect(element)
        const others: TourRect[] = []
        for (const other of beats) {
          if (other === beat) continue
          const otherElement = findFirstGuideTarget(other.targets)
          if (otherElement && otherElement !== element) others.push(toRect(otherElement))
        }
        next = {hole: padRect(area, HOLE_PADDING), callouts, overlays: findOpenOverlays(), others}
      }
      if (previous === undefined || !sameLit(previous, next)) {
        previous = next
        setLit(next)
      }
      const width = window.innerWidth
      const height = window.innerHeight
      setViewport((current) =>
        current.width === width && current.height === height ? current : {width, height},
      )
      const measured = cardRef.current?.getBoundingClientRect().height
      if (measured) setCardHeight((current) => (current === measured ? current : measured))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [beat, beats])

  // The step is done, maybe in another way than the beats show. "Show me" moves on to the next
  // surface it still has to introduce, or ends when there is none. Only a change counts, so a step
  // that was already done when "Show me" started still shows all its beats.
  const indexRef = useRef(index)
  useEffect(() => {
    indexRef.current = index
  }, [index])
  useEffect(() => {
    const isDone = () => Boolean(step.doneWhen?.(checkContext()))
    let handled = isDone()
    const timer = setInterval(() => {
      if (handled || !isDone()) return
      handled = true
      const next = getBeatIndexAfterStepDone(step.showMe ?? [], indexRef.current)
      if (next === null) onFinish()
      else setIndex(next)
    }, CHECK_INTERVAL_MS)
    return () => clearInterval(timer)
  }, [onFinish, step])

  // An action beat with its own check moves on when the check turns true
  useEffect(() => {
    if (beat?.kind !== 'action' || !beat.doneWhen) return undefined
    const doneWhen = beat.doneWhen
    const timer = setInterval(() => {
      if (doneWhen(checkContext())) {
        if (index >= beats.length - 1) onFinish()
        else setIndex(index + 1)
      }
    }, CHECK_INTERVAL_MS)
    return () => clearInterval(timer)
  }, [beat, beats.length, index, onFinish])

  // An action beat without its own check moves on when the person clicks the lit control. The
  // click's path is read, not the page: a control often goes away as it does its job (Create
  // variant turns into its form), and the path still holds it. Capture phase, so Studio cannot
  // stop the click before the coach sees it; the state change renders after the click is handled.
  useEffect(() => {
    if (beat?.kind !== 'action' || beat.doneWhen) return undefined
    const targets = beat.targets
    const handleClick = (event: MouseEvent) => {
      const onTarget = event
        .composedPath()
        .some(
          (node) =>
            node instanceof Element && targets.some((target) => matchesGuideTarget(node, target)),
        )
      if (!onTarget || paused) return
      if (index >= beats.length - 1) onFinish()
      else setIndex(index + 1)
    }
    document.addEventListener('click', handleClick, true)
    return () => document.removeEventListener('click', handleClick, true)
  }, [beat, beats.length, index, onFinish, paused])

  // A click outside the card, the lit control and what it opened pauses "Show me". The click is
  // not stopped, so it does its job in Studio. Clicks while nothing is lit never pause: the person
  // is on the way to the beat's target.
  useEffect(() => {
    if (paused || !beat) return undefined
    const handlePointerDown = (event: PointerEvent) => {
      const current = litRef.current
      if (!current) return
      const path = event.composedPath()
      const inCoach = path.some(
        (node) => node instanceof Element && node.closest('[data-testid="studio-guide-coach"]'),
      )
      if (inCoach) return
      const inOverlay = path.some(
        (node) => node instanceof Element && node.matches(OVERLAY_SELECTOR),
      )
      if (inOverlay) return
      if (beat.kind === 'action' && isInside(current.hole, event.clientX, event.clientY)) return
      setPaused(true)
    }
    document.addEventListener('pointerdown', handlePointerDown, true)
    return () => document.removeEventListener('pointerdown', handlePointerDown, true)
  }, [beat, paused])

  // Escape closes the innermost thing first: an open menu, popover or dialog gets it. With none
  // open, Escape leaves "Show me".
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || isOverlayOpen()) return
      event.stopPropagation()
      onExit()
    }
    window.addEventListener('keydown', handleKeyDown, true)
    return () => window.removeEventListener('keydown', handleKeyDown, true)
  }, [onExit])

  if (!beat) return null

  if (paused) {
    return createPortal(
      <div data-beat-index={index} data-paused="true" data-testid="studio-guide-coach">
        <Card
          data-testid="studio-guide-coach-paused"
          padding={3}
          radius={3}
          shadow={3}
          style={{position: 'fixed', bottom: 16, right: 16, zIndex: COACH_Z_INDEX + 2}}
        >
          <Flex align="center" gap={3}>
            <Text muted size={1}>
              {t('tours.coach.paused')}
            </Text>
            <Button
              data-testid="studio-guide-coach-exit"
              mode="bleed"
              onClick={onExit}
              text={t('tours.coach.action.exit')}
            />
            <Button
              data-testid="studio-guide-coach-resume"
              mode="default"
              onClick={() => setPaused(false)}
              text={t('tours.coach.action.resume')}
              tone="primary"
            />
          </Flex>
        </Card>
      </div>,
      document.body,
    )
  }

  const card = {width: COACH_CARD_WIDTH, height: cardHeight}
  const cardPosition: CSSProperties = lit
    ? getCoachCardPosition(lit.hole, card, viewport, [
        ...lit.callouts.map((callout) => padRect(callout.rect, 40)),
        ...lit.overlays,
        ...lit.others,
      ])
    : {bottom: 16, right: 16}
  const holes = lit ? [lit.hole, ...lit.callouts.map((callout) => padRect(callout.rect, 2))] : []
  const picture = step.picture && isGuidePictureId(step.picture) ? step.picture : null

  return createPortal(
    <div
      data-beat-index={index}
      data-beat-kind={beat.kind}
      data-lit={lit ? 'true' : 'false'}
      data-step-id={step.id}
      data-testid="studio-guide-coach"
    >
      {lit ? (
        <svg
          aria-hidden="true"
          data-testid="studio-guide-coach-dim"
          height={viewport.height}
          style={{position: 'fixed', inset: 0, zIndex: COACH_DIM_Z_INDEX, pointerEvents: 'none'}}
          width={viewport.width}
        >
          <defs>
            <mask id={`${titleId}-mask`}>
              <rect fill="white" height={viewport.height} width={viewport.width} x={0} y={0} />
              {holes.map((hole, holeIndex) => (
                <rect
                  fill="black"
                  height={hole.height}
                  key={holeIndex}
                  rx={6}
                  width={hole.width}
                  x={hole.left}
                  y={hole.top}
                />
              ))}
            </mask>
          </defs>
          <rect
            fill={DIM_COLOR}
            height={viewport.height}
            mask={`url(#${titleId}-mask)`}
            width={viewport.width}
            x={0}
            y={0}
          />
        </svg>
      ) : null}
      {lit ? (
        <div
          aria-hidden="true"
          data-testid="studio-guide-coach-ring"
          style={{
            position: 'fixed',
            top: lit.hole.top,
            left: lit.hole.left,
            width: lit.hole.width,
            height: lit.hole.height,
            borderRadius: 6,
            boxShadow: '0 0 0 2px var(--card-focus-ring-color, #2276fc)',
            pointerEvents: 'none',
            zIndex: COACH_Z_INDEX,
          }}
        />
      ) : null}
      {lit?.callouts.map((callout, calloutIndex) => (
        <Card
          data-testid="studio-guide-coach-callout"
          key={calloutIndex}
          padding={2}
          radius={2}
          shadow={2}
          style={{
            position: 'fixed',
            ...getCalloutLabelPosition(
              callout.rect,
              viewport,
              lit.callouts.filter((other) => other !== callout).map((other) => other.rect),
            ),
            zIndex: COACH_Z_INDEX + 1,
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
          }}
          tone="primary"
        >
          <Text size={1} weight="medium">
            {t(callout.label)}
          </Text>
        </Card>
      ))}
      <Card
        aria-labelledby={titleId}
        aria-live="polite"
        data-testid="studio-guide-coach-card"
        padding={4}
        radius={3}
        ref={cardRef}
        role="region"
        shadow={3}
        style={{
          position: 'fixed',
          width: COACH_CARD_WIDTH,
          maxWidth: 'calc(100vw - 24px)',
          zIndex: COACH_Z_INDEX + 2,
          ...cardPosition,
        }}
      >
        <Stack gap={4}>
          {picture && (index === 0 || beat.kind === 'surface') ? (
            <Box data-testid="studio-guide-coach-picture">
              <GuidePicture id={picture} />
            </Box>
          ) : null}
          <Stack gap={3}>
            <Text id={titleId} muted size={0} weight="medium">
              {t(step.title)}
            </Text>
            <Text data-testid="studio-guide-coach-text" size={1}>
              {t(beat.text)}
            </Text>
            {lit ? null : (
              <Text data-testid="studio-guide-coach-waiting" muted size={1}>
                {t('tours.coach.waiting')}
              </Text>
            )}
          </Stack>
          <Flex align="center" gap={2}>
            <Box flex={1}>
              <Text muted size={0}>
                {t('tours.coach.beat-count', {current: index + 1, total: beats.length})}
              </Text>
            </Box>
            <Button
              data-testid="studio-guide-coach-exit"
              mode="bleed"
              onClick={onExit}
              text={t('tours.coach.action.exit')}
            />
            {index > 0 ? (
              <Button
                data-testid="studio-guide-coach-back"
                mode="ghost"
                onClick={() => setIndex(index - 1)}
                text={t('tours.coach.action.back')}
              />
            ) : null}
            {beat.kind === 'surface' ? (
              <Button
                data-testid="studio-guide-coach-next"
                mode="default"
                onClick={advance}
                text={isLast ? t('tours.coach.action.done') : t('tours.coach.action.next')}
                tone="primary"
              />
            ) : null}
          </Flex>
        </Stack>
      </Card>
    </div>,
    document.body,
  )
}

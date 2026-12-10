import {Box, Card, Flex, Stack, Text} from '@sanity/ui'
import {type CSSProperties, useCallback, useEffect, useId, useState} from 'react'
import {createPortal} from 'react-dom'

import {Button} from '../../../ui-components/button/Button'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {findTourAnchor} from '../anchors'
import {getTourCardPosition, TOUR_CARD_WIDTH, type TourRect} from '../cardPosition'
import {type StudioChangeTour, type StudioTourStep} from '../types'

/** Above the navbar, menus and dialogs, so the dim covers all of Studio. */
const OVERLAY_Z_INDEX = 100_000

/** Room around the element inside the cut-out, in pixels. */
const CUTOUT_PADDING = 4

const OVERLAY_STYLE: CSSProperties = {
  position: 'fixed',
  inset: 0,
  zIndex: OVERLAY_Z_INDEX,
}

const DIM_STYLE: CSSProperties = {
  position: 'absolute',
  inset: 0,
  background: 'rgba(0, 0, 0, 0.45)',
}

const CENTERED_CARD_STYLE: CSSProperties = {
  position: 'fixed',
  top: '30%',
  left: '50%',
  transform: 'translateX(-50%)',
  width: TOUR_CARD_WIDTH,
  maxWidth: 'calc(100vw - 24px)',
}

/** @internal */
export interface StudioTourRunnerProps {
  tour: StudioChangeTour
  /**
   * Called when the tour ends. `seen` is true when the person finished or skipped it, and false
   * when nothing of the tour was on screen to show.
   */
  onClose: (seen: boolean) => void
}

function sameRect(a: TourRect | null, b: TourRect | null): boolean {
  if (a === b) return true
  if (!a || !b) return false
  return a.top === b.top && a.left === b.left && a.width === b.width && a.height === b.height
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Keeps Tab and Shift+Tab inside the card: from the last control Tab goes to the first, from the
 * first Shift+Tab goes to the last, and focus outside the card comes back in.
 */
function trapTab(event: KeyboardEvent, card: HTMLElement | null): void {
  if (event.key !== 'Tab' || !card) return
  const focusable = Array.from(card.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
  if (focusable.length === 0) {
    event.preventDefault()
    return
  }
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  const active = document.activeElement
  const inside = active instanceof Node && card.contains(active)
  if (!inside) {
    event.preventDefault()
    ;(event.shiftKey ? last : first).focus()
  } else if (event.shiftKey && active === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && active === last) {
    event.preventDefault()
    first.focus()
  }
}

function readRect(element: HTMLElement): TourRect {
  const {top, left, width, height} = element.getBoundingClientRect()
  return {top, left, width, height}
}

/**
 * Plays a tour: dims Studio, cuts a hole around the element of the current step and shows a card
 * beside it. Steps whose element is not on screen are left out. Escape, Skip and Done end the
 * tour.
 *
 * @internal
 */
export function StudioTourRunner(props: StudioTourRunnerProps) {
  const {tour, onClose} = props
  const {t} = useTranslation()
  const titleId = useId()

  // The steps that can be shown, decided when the tour starts so the count stays the same
  const [steps] = useState<StudioTourStep[]>(() =>
    tour.steps.filter((step) => findTourAnchor(step.anchor) !== null),
  )
  const [index, setIndex] = useState(0)
  const [rect, setRect] = useState<TourRect | null>(null)
  const [viewport, setViewport] = useState(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
  }))

  const step: StudioTourStep | undefined = steps[index]
  const isLast = index === steps.length - 1

  const handleSkip = useCallback(() => onClose(true), [onClose])
  const handleBack = useCallback(() => setIndex((current) => Math.max(0, current - 1)), [])
  const handleNext = useCallback(() => {
    if (isLast) {
      onClose(true)
    } else {
      setIndex((current) => current + 1)
    }
  }, [isLast, onClose])
  const handleNothingToShow = useCallback(() => onClose(false), [onClose])

  // Follow the element while it moves (scroll, resize, layout shifts). A step whose element went
  // away is skipped.
  useEffect(() => {
    if (!step) return undefined
    let frame = 0
    let previous: TourRect | null = null
    const tick = () => {
      const element = findTourAnchor(step.anchor)
      if (!element) {
        if (isLast) {
          onClose(true)
        } else {
          setIndex((current) => current + 1)
        }
        return
      }
      const next = readRect(element)
      if (!sameRect(previous, next)) {
        previous = next
        setRect(next)
      }
      setViewport((current) =>
        current.width === window.innerWidth && current.height === window.innerHeight
          ? current
          : {width: window.innerWidth, height: window.innerHeight},
      )
      frame = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(frame)
  }, [isLast, onClose, step])

  // Focus moves into the card on every step (the card remounts per step), and back to where it
  // was when the tour ends. What had focus is read while rendering, before the card's button takes
  // it: an effect would run after that and read the card's own button.
  const [previouslyFocused] = useState(() => document.activeElement)
  const focusOnMount = useCallback((element: HTMLButtonElement | null) => {
    element?.focus()
  }, [])
  useEffect(() => {
    return () => {
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
        previouslyFocused.focus()
      }
    }
  }, [previouslyFocused])

  // Escape ends the tour, and Tab stays in the card, before anything under the overlay sees the
  // key
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab') {
        trapTab(
          event,
          document.querySelector<HTMLElement>(
            '[data-testid="studio-tour-overlay"] [role="dialog"]',
          ),
        )
        return
      }
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      onClose(steps.length > 0)
    }
    document.addEventListener('keydown', handleKeyDown, true)
    return () => document.removeEventListener('keydown', handleKeyDown, true)
  }, [onClose, steps.length])

  if (!step) {
    return createPortal(
      <div data-testid="studio-tour-overlay" style={OVERLAY_STYLE}>
        <div style={DIM_STYLE} />
        <Card
          aria-labelledby={titleId}
          aria-modal="true"
          data-testid="studio-tour-card"
          padding={4}
          radius={3}
          role="dialog"
          shadow={3}
          style={CENTERED_CARD_STYLE}
        >
          <Stack gap={4}>
            <Text id={titleId} size={1} weight="medium">
              {t(tour.title)}
            </Text>
            <Text muted size={1}>
              {t('tours.runner.nothing-on-screen')}
            </Text>
            <Flex justify="flex-end">
              <Button
                mode="default"
                onClick={handleNothingToShow}
                ref={focusOnMount}
                text={t('tours.runner.action.close')}
                tone="primary"
              />
            </Flex>
          </Stack>
        </Card>
      </div>,
      document.body,
    )
  }

  const cardPosition = rect ? getTourCardPosition(rect, viewport) : null
  const cutoutStyle: CSSProperties | undefined = rect
    ? {
        position: 'fixed',
        top: rect.top - CUTOUT_PADDING,
        left: rect.left - CUTOUT_PADDING,
        width: rect.width + CUTOUT_PADDING * 2,
        height: rect.height + CUTOUT_PADDING * 2,
        borderRadius: 6,
        boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.45)',
        pointerEvents: 'none',
      }
    : undefined

  return createPortal(
    <div data-testid="studio-tour-overlay" data-tour-id={tour.id} style={OVERLAY_STYLE}>
      {cutoutStyle ? <div data-testid="studio-tour-cutout" style={cutoutStyle} /> : null}
      {cardPosition ? (
        <Card
          aria-labelledby={titleId}
          aria-modal="true"
          data-step-anchor={step.anchor}
          data-testid="studio-tour-card"
          key={index}
          padding={4}
          radius={3}
          role="dialog"
          shadow={3}
          style={{
            position: 'fixed',
            width: TOUR_CARD_WIDTH,
            maxWidth: 'calc(100vw - 24px)',
            ...cardPosition,
          }}
        >
          <Stack gap={4}>
            <Stack gap={3}>
              <Text id={titleId} size={1} weight="medium">
                {t(step.title)}
              </Text>
              <Text muted size={1}>
                {t(step.body)}
              </Text>
              {step.previously ? (
                <Text data-testid="studio-tour-previously" muted size={1}>
                  {t('tours.runner.previously', {previously: t(step.previously)})}
                </Text>
              ) : null}
            </Stack>
            <Flex align="center" gap={2}>
              <Box flex={1}>
                <Text data-testid="studio-tour-step-count" muted size={0}>
                  {t('tours.runner.step-count', {current: index + 1, total: steps.length})}
                </Text>
              </Box>
              {isLast ? null : (
                <Button
                  data-testid="studio-tour-skip"
                  mode="bleed"
                  onClick={handleSkip}
                  text={t('tours.runner.action.skip')}
                />
              )}
              {index > 0 ? (
                <Button
                  data-testid="studio-tour-back"
                  mode="ghost"
                  onClick={handleBack}
                  text={t('tours.runner.action.back')}
                />
              ) : null}
              <Button
                data-testid={isLast ? 'studio-tour-done' : 'studio-tour-next'}
                mode="default"
                onClick={handleNext}
                ref={focusOnMount}
                text={isLast ? t('tours.runner.action.done') : t('tours.runner.action.next')}
                tone="primary"
              />
            </Flex>
          </Stack>
        </Card>
      ) : null}
    </div>,
    document.body,
  )
}

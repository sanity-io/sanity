import {PlayIcon} from '@sanity/icons/Play'
import {type CSSProperties, lazy, Suspense, useCallback, useEffect, useMemo, useState} from 'react'

import {Menu} from '../../../ui-components/menu/Menu'
import {MenuButton} from '../../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../../ui-components/menuItem/MenuItem'
import {StatusButton} from '../../components/StatusButton'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {useWorkspace} from '../../studio/workspace'
import {findTourAnchor} from '../anchors'
import {readOpenGuideId, writeOpenGuideId} from '../guideProgress'
import {
  claimAutoStart,
  getAvailableTours,
  getTourById,
  hasClaimedAutoStart,
  pickAutoStartTour,
} from '../registry'
import {isTourSeen, markTourSeen} from '../seenState'
import {isStudioGuide, type StudioTour, type StudioTourContext} from '../types'

// The runner and the guide panel render only while a tour plays, so they stay out of the navbar
// chunk
const StudioTourRunner = lazy(() => import('./StudioTourRunner.lazy'))
const StudioGuidePanel = lazy(() => import('./StudioGuidePanel.lazy'))

/**
 * How long Studio settles before a tour starts on its own, and how often it looks again for the
 * element a tour points at, in milliseconds.
 */
export const TOUR_AUTO_START_DELAY_MS = 1500

const UNSEEN_DOT_STYLE: CSSProperties = {
  display: 'inline-block',
  width: 6,
  height: 6,
  borderRadius: 3,
  backgroundColor: 'var(--card-badge-primary-dot-color)',
}

function UnseenDot() {
  const {t} = useTranslation()
  return (
    <span
      aria-label={t('tours.menu.unseen')}
      data-testid="studio-tours-unseen-dot"
      role="img"
      style={UNSEEN_DOT_STYLE}
    />
  )
}

function getUnseenTourIds(tours: StudioTour[]): ReadonlySet<string> {
  return new Set(tours.filter((tour) => !isTourSeen(tour.id)).map((tour) => tour.id))
}

/** Guides first, then the tours of changes, each in registry order. */
function sortGuidesFirst(tours: StudioTour[]): StudioTour[] {
  return [...tours.filter(isStudioGuide), ...tours.filter((tour) => !isStudioGuide(tour))]
}

/**
 * The Tours button in the navbar, and the place tours play from. Lists every available tour, so
 * anyone can replay one, with a dot on the ones not seen yet. Once per page load, a short while
 * after Studio settles, it starts the first unseen tour whose first element is on screen.
 *
 * The navbar renders it only when variants are enabled.
 *
 * @internal
 */
export function StudioToursButton() {
  const {t} = useTranslation()
  const {beta} = useWorkspace()
  const variantsEnabled = Boolean(beta?.variants?.enabled)
  const ctx = useMemo((): StudioTourContext => ({variantsEnabled}), [variantsEnabled])
  const tours = useMemo(() => sortGuidesFirst(getAvailableTours(ctx)), [ctx])

  // A guide left open (the person reloaded or followed a link mid-guide) opens again
  const [activeTourId, setActiveTourId] = useState<string | null>(() => {
    const openGuideId = readOpenGuideId()
    return openGuideId && tours.some((tour) => tour.id === openGuideId && isStudioGuide(tour))
      ? openGuideId
      : null
  })
  const [unseenTourIds, setUnseenTourIds] = useState(() => getUnseenTourIds(tours))
  const activeTour = activeTourId ? getTourById(activeTourId, tours) : undefined

  // Look again every little while until one tour has started: the element a tour points at may
  // only appear later, for example once a document is open. A check is a few attribute lookups,
  // and it stops once a tour has started or every tour was seen.
  useEffect(() => {
    if (activeTourId || hasClaimedAutoStart()) return undefined
    const timer = setInterval(() => {
      if (
        hasClaimedAutoStart() ||
        tours.every((tour) => isStudioGuide(tour) || isTourSeen(tour.id))
      ) {
        clearInterval(timer)
        return
      }
      const tour = pickAutoStartTour({
        tours,
        ctx,
        isSeen: (tourId) => isTourSeen(tourId),
        hasAnchor: (anchor) => findTourAnchor(anchor) !== null,
      })
      if (tour && claimAutoStart()) {
        clearInterval(timer)
        setActiveTourId(tour.id)
      }
    }, TOUR_AUTO_START_DELAY_MS)
    return () => clearInterval(timer)
  }, [activeTourId, ctx, tours])

  const handleStart = useCallback(
    (tourId: string) => {
      // A tour started by hand counts as this page load's tour, so none starts on its own after it
      claimAutoStart()
      if (tours.some((tour) => tour.id === tourId && isStudioGuide(tour))) writeOpenGuideId(tourId)
      setActiveTourId(tourId)
    },
    [tours],
  )

  const handleGuideClose = useCallback(() => {
    writeOpenGuideId(null)
    setActiveTourId(null)
    setUnseenTourIds(getUnseenTourIds(tours))
  }, [tours])

  const handleClose = useCallback(
    (seen: boolean) => {
      if (seen && activeTourId) markTourSeen(activeTourId)
      setActiveTourId(null)
      setUnseenTourIds(getUnseenTourIds(tours))
    },
    [activeTourId, tours],
  )

  const handleMenuOpen = useCallback(() => {
    setUnseenTourIds(getUnseenTourIds(tours))
  }, [tours])

  if (tours.length === 0) return null

  // A guide that is not finished yet does not light the button: it never starts on its own, and
  // it stays unfinished until the person works through it
  const hasUnseenTour = tours.some((tour) => !isStudioGuide(tour) && unseenTourIds.has(tour.id))

  return (
    <>
      <MenuButton
        button={
          <StatusButton
            aria-label={t('tours.menu.button-label')}
            data-testid="studio-tours-button"
            icon={PlayIcon}
            mode="bleed"
            tone={hasUnseenTour ? 'primary' : undefined}
            tooltipProps={{content: t('tours.menu.button-label')}}
          />
        }
        id="menu-button-studio-tours"
        menu={
          <Menu data-testid="studio-tours-menu">
            {tours.map((tour) => (
              <TourMenuItem
                key={tour.id}
                onStart={handleStart}
                tour={tour}
                unseen={unseenTourIds.has(tour.id)}
              />
            ))}
          </Menu>
        }
        onOpen={handleMenuOpen}
        popover={{constrainSize: true, placement: 'bottom', portal: true, tone: 'default'}}
      />
      {activeTour ? (
        <Suspense fallback={null}>
          {isStudioGuide(activeTour) ? (
            <StudioGuidePanel guide={activeTour} key={activeTour.id} onClose={handleGuideClose} />
          ) : (
            <StudioTourRunner key={activeTour.id} onClose={handleClose} tour={activeTour} />
          )}
        </Suspense>
      ) : null}
    </>
  )
}

function TourMenuItem(props: {
  onStart: (tourId: string) => void
  tour: StudioTour
  unseen: boolean
}) {
  const {onStart, tour, unseen} = props
  const {t} = useTranslation()
  const handleClick = useCallback(() => onStart(tour.id), [onStart, tour.id])
  return (
    <MenuItem
      badgeText={isStudioGuide(tour) ? t('tours.menu.guide-badge') : undefined}
      data-testid={`studio-tours-menu-item-${tour.id}`}
      iconRight={unseen ? <UnseenDot /> : undefined}
      onClick={handleClick}
      text={t(tour.title)}
      tooltipProps={{content: t(tour.description), placement: 'left'}}
    />
  )
}

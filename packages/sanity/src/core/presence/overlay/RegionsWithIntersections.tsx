import {clsx} from 'clsx'
import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type RefAttributes,
} from 'react'

import {
  DEBUG,
  INTERSECTION_ELEMENT_PADDING,
  INTERSECTION_THRESHOLDS,
  SNAP_TO_DOCK_DISTANCE_BOTTOM,
  SNAP_TO_DOCK_DISTANCE_TOP,
} from '../constants'
import {
  type FieldPresenceData,
  type RegionWithIntersectionDetails,
  type ReportedRegionWithRect,
} from '../types'
import {createIntersectionObserver} from './intersectionObserver'
import {
  bottomRegionWrapper,
  bottomRegionWrapperDebug,
  contentWrapper,
  middleRegionWrapper,
  middleRegionWrapperDebug,
  overlayWrapper,
  rootWrapper,
  topRegionOffsetVar,
  topRegionWrapper,
  topRegionWrapperDebug,
} from './RegionsWithIntersections.css'
import {WithIntersection} from './WithIntersection'

interface RegionsWithIntersectionsProps {
  regions: ReportedRegionWithRect<FieldPresenceData>[]
  render: (
    regionsWithIntersectionDetails: RegionWithIntersectionDetails[],
    containerWidth: number,
  ) => ReactNode | null
  children: ReactNode
  margins: [number, number, number, number]
}

const toPx = (num: number) => `${num}px`
const negate = (num: number) => 0 - num

export function RegionsWithIntersections(
  props: RegionsWithIntersectionsProps & RefAttributes<HTMLDivElement>,
) {
  const {
    ref,
    regions,
    render,
    children,
    margins: [mt, mr, mb, ml],
  } = props

  const overlayRef = useRef<HTMLDivElement | null>(null)

  // Make sure `margins` is memoized
  const margins = useMemo<[number, number, number, number]>(
    () => [mt, mr, mb, ml],
    [mt, mr, mb, ml],
  )

  const io = useMemo(
    () =>
      createIntersectionObserver({
        rootMargin: margins.map(negate).map(toPx).join(' '),
        threshold: INTERSECTION_THRESHOLDS,
      }),
    [margins],
  )

  const [intersections, setIntersections] = useState<
    Record<
      string,
      | {
          boundingClientRect: {top: number; bottom: number}
          isIntersecting: boolean
          intersectionRect: {top: number; bottom: number}
        }
      | undefined
    >
  >({})

  const onIntersection = useCallback((id: any, entry: any) => {
    setIntersections((current) => ({...current, [id]: entry}))
  }, [])

  const [overlayWidth, setOverlayWidth] = useState(0)
  useLayoutEffect(() => {
    if (!overlayRef.current) return undefined

    setOverlayWidth(overlayRef.current.offsetWidth)

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (entry) {
        setOverlayWidth(entry.contentRect.width)
      }
    })

    observer.observe(overlayRef.current)

    return () => observer.disconnect()
  }, [])

  const top = intersections['::top']
  const bottom = intersections['::bottom']
  const regionsWithIntersectionDetails: RegionWithIntersectionDetails[] = useMemo(
    () =>
      (top && bottom
        ? regions
            .filter((region) => region.presence?.length > 0)
            .map((region): RegionWithIntersectionDetails | null => {
              const intersection = intersections[region.id]

              if (!intersection) {
                return null
              }

              const {bottom: boundsBottom, top: boundsTop} = intersection.boundingClientRect

              const aboveTop = intersection.boundingClientRect.top < top.boundingClientRect.bottom
              const belowBottom =
                intersection.boundingClientRect.top < bottom.boundingClientRect.top

              const distanceTop = intersection.isIntersecting
                ? boundsTop - (intersection.intersectionRect.top - INTERSECTION_ELEMENT_PADDING)
                : aboveTop
                  ? -top.boundingClientRect.bottom
                  : bottom.boundingClientRect.top

              const distanceBottom = intersection.isIntersecting
                ? -(
                    boundsBottom -
                    (intersection.intersectionRect.bottom + INTERSECTION_ELEMENT_PADDING)
                  )
                : belowBottom
                  ? bottom.boundingClientRect.top
                  : -top.boundingClientRect.bottom

              const position =
                distanceTop <= SNAP_TO_DOCK_DISTANCE_TOP
                  ? 'top'
                  : distanceBottom <= SNAP_TO_DOCK_DISTANCE_BOTTOM
                    ? 'bottom'
                    : 'inside'

              return {
                distanceTop,
                distanceBottom,
                region,
                position,
              }
            })
            .filter(Boolean)
        : []) as RegionWithIntersectionDetails[],
    [bottom, intersections, regions, top],
  )

  return (
    <div className={rootWrapper} ref={ref}>
      <WithIntersection
        className={clsx(topRegionWrapper, DEBUG && topRegionWrapperDebug)}
        style={{[topRegionOffsetVar]: `${mt - 1}px`} as CSSProperties}
        io={io}
        id="::top"
        onIntersection={onIntersection}
      />
      <div className={contentWrapper}>{children}</div>
      <div className={overlayWrapper} ref={overlayRef}>
        {overlayWidth && render(regionsWithIntersectionDetails, overlayWidth)}
      </div>
      {regions.map((region) => {
        const forceWidth = region.rect.width === 0
        return (
          <WithIntersection
            key={region.id}
            className={clsx(middleRegionWrapper, DEBUG && middleRegionWrapperDebug)}
            io={io}
            onIntersection={onIntersection}
            id={region.id}
            style={{
              width: forceWidth ? 1 : region.rect.width,
              left: region.rect.left - (forceWidth ? 1 : 0),
              top: region.rect.top - INTERSECTION_ELEMENT_PADDING,
              height: region.rect.height + INTERSECTION_ELEMENT_PADDING * 2,
            }}
          />
        )
      })}
      <WithIntersection
        className={clsx(bottomRegionWrapper, DEBUG && bottomRegionWrapperDebug)}
        id="::bottom"
        io={io}
        onIntersection={onIntersection}
      />
    </div>
  )
}

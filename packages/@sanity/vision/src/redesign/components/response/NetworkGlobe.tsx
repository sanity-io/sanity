import {type Arc, type COBEOptions, type Marker} from 'cobe'
import {useEffect, useRef} from 'react'
import {useTheme_v2 as useThemeV2} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'

import {type ApproximateLocation} from '../../util/timeZoneLocation'
import * as styles from './NetworkGlobe.module.css'
import * as motion from './responseTabs.module.css'

const SIZE = 168
/** How long the globe takes to turn from you to the way the query took */
const TURN_MS = 1200
/** The arc starts drawing a little after the turn does, so it draws on a globe that is in view */
const ARC_DELAY_MS = 300
const ARC_MS = 1000
/**
 * Further apart than this, centring the globe between two places leaves both at its edge, where
 * the land is squashed and the arc cuts straight across the middle. The globe unrolls into a flat
 * map instead.
 */
const FLAT_ROUTE_DEGREES = 140
/** Fewer than cobe's demo uses: at this size more read as a screen door on a 1x screen */
const MAP_SAMPLES = 12_000
/** Unrolled, all the dots land on a map smaller than the globe's disc, so fewer keep them apart */
const FLAT_MAP_SAMPLES = 5_000
const ARC_WIDTH = 0.8
/** An arc is drawn thinner the flatter the map, so it needs more to read as the same line */
const FLAT_ARC_WIDTH = 1.8

/** cobe draws the globe; it is only fetched once the Response tab shows a response */
const loadCobe = () => import('cobe')
const YOU_COLOR: [number, number, number] = [0.25, 0.55, 1]
const API_COLOR: [number, number, number] = [1, 0.45, 0.2]

type GlobeLook = Pick<COBEOptions, 'dark' | 'diffuse' | 'mapBrightness' | 'baseColor' | 'glowColor'>

/** Light dots on a dark sphere in the dark scheme, dark dots on a light one in the light scheme */
const DARK_GLOBE: GlobeLook = {
  dark: 1,
  diffuse: 1.2,
  mapBrightness: 6,
  baseColor: [0.3, 0.3, 0.34],
  glowColor: [0.2, 0.2, 0.24],
}
const LIGHT_GLOBE: GlobeLook = {
  dark: 0,
  diffuse: 1.6,
  mapBrightness: 8,
  baseColor: [0.96, 0.96, 0.98],
  glowColor: [0.8, 0.82, 0.88],
}

/** The attributes cobe asks for, so the context made for it first is the one it gets */
const CONTEXT_ATTRIBUTES: WebGLContextAttributes = {
  alpha: true,
  stencil: false,
  antialias: true,
  depth: false,
  preserveDrawingBuffer: false,
}
const DOT_RADIUS = 'smoothstep(8e-3,0.,g)'
const LARGER_DOT_RADIUS = 'smoothstep(8.8e-3,0.,g)'

/**
 * cobe draws every land dot with one radius in its fragment shader, with no option for it, and
 * at this size a dot is about a pixel wide. The canvas gets the WebGL context cobe will ask for
 * ahead of it, which hands cobe's shader on with that radius a tenth larger; a cobe whose shader
 * reads otherwise keeps its own dots.
 */
function enlargeDots(canvas: HTMLCanvasElement): void {
  const context =
    canvas.getContext('webgl2', CONTEXT_ATTRIBUTES) ??
    canvas.getContext('webgl', CONTEXT_ATTRIBUTES)
  if (!context) return
  const shaderSource = context.shaderSource.bind(context)
  context.shaderSource = (shader, source) =>
    shaderSource(shader, source.replace(DOT_RADIUS, LARGER_DOT_RADIUS))
}

/**
 * The settled picture of a globe, as a plain canvas: a copy of the WebGL canvas's last frame,
 * taken in the callback that drew it, before the browser composites and clears it
 */
function stillOf(canvas: HTMLCanvasElement): HTMLCanvasElement | undefined {
  const still = document.createElement('canvas')
  still.width = canvas.width
  still.height = canvas.height
  still.className = canvas.className
  still.style.cssText = canvas.style.cssText
  still.dataset.ready = ''
  const context = still.getContext('2d')
  if (!context) return undefined
  context.drawImage(canvas, 0, 0)
  return still
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}

function unitVector({latitude, longitude}: ApproximateLocation): [number, number, number] {
  return [
    Math.cos(toRadians(latitude)) * Math.cos(toRadians(longitude)),
    Math.cos(toRadians(latitude)) * Math.sin(toRadians(longitude)),
    Math.sin(toRadians(latitude)),
  ]
}

/** The point halfway between two places on the sphere, so both are in view */
function midpoint(a: ApproximateLocation, b: ApproximateLocation): ApproximateLocation {
  const [ax, ay, az] = unitVector(a)
  const [bx, by, bz] = unitVector(b)
  const [x, y, z] = [ax + bx, ay + by, az + bz]
  return {
    latitude: (Math.atan2(z, Math.hypot(x, y)) * 180) / Math.PI,
    longitude: (Math.atan2(y, x) * 180) / Math.PI,
  }
}

/** The angle between two places, seen from the middle of the sphere, in degrees */
function degreesBetween(a: ApproximateLocation, b: ApproximateLocation): number {
  const [ax, ay, az] = unitVector(a)
  const [bx, by, bz] = unitVector(b)
  const cosine = Math.min(1, Math.max(-1, ax * bx + ay * by + az * bz))
  return (Math.acos(cosine) * 180) / Math.PI
}

/** Starts fast and settles, `progress` being how far along from 0 to 1, clamped to that range */
function easeOut(progress: number): number {
  return 1 - (1 - Math.min(Math.max(progress, 0), 1)) ** 3
}

/** cobe's rotation that faces a place (its README's `locationToAngles`) */
function facing({latitude, longitude}: ApproximateLocation): {phi: number; theta: number} {
  return {phi: Math.PI - (toRadians(longitude) - Math.PI / 2), theta: toRadians(latitude)}
}

export interface NetworkGlobeProps {
  /** Roughly where the browser is */
  you: ApproximateLocation | undefined
  /** Where the query ran */
  api: ApproximateLocation | undefined
  /** The query went all the way to the API, rather than being answered by the CDN near you */
  reachedApi: boolean
  /**
   * groq-store-wasm answered on this device: the query went nowhere, so there is no region or
   * arc, and a crab stands in for your dot
   */
  local?: boolean
}

/**
 * A globe with you and the region the query ran in, and an arc between them when the request
 * travelled there. It turns from you to the way the query took while the arc draws in, and a route
 * too long to keep both places clear of the globe's edge ends as a flat map. With reduced motion
 * it is drawn at the end of all that. Without WebGL it stays blank and the text next to it says
 * the same. cobe moves its canvas around in the DOM and a destroyed globe leaves it unusable, so
 * each picture gets a canvas of its own that React does not manage. Once the globe has stopped
 * turning, or its tab is hidden after it has drawn, its canvas is swapped for a still copy of the
 * settled picture and the globe destroyed, freeing its WebGL context; the still stays when the
 * effect is torn down by hiding the tab, so showing the tab again shows it as it was instead of
 * turning the globe in once more.
 */
export function NetworkGlobe({you, api: apiProp, reachedApi, local = false}: NetworkGlobeProps) {
  const api = local ? undefined : apiProp
  const containerRef = useRef<HTMLDivElement>(null)
  const dark = useThemeV2().color._dark
  const settledRef = useRef<{key: string; still: HTMLCanvasElement} | null>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined
    const key = JSON.stringify([you, api, reachedApi, dark, local])
    const settled = settledRef.current
    if (settled?.key === key && container.contains(settled.still)) return undefined
    settledRef.current = null
    container.replaceChildren()
    if (!you && !api) return undefined
    const canvas = document.createElement('canvas')
    canvas.className = motion.globe
    canvas.style.width = `${SIZE}px`
    canvas.style.height = `${SIZE}px`
    container.append(canvas)
    let cancelled = false
    let destroy: (() => void) | undefined
    // Drawn at twice the size at least, so the map's dots stay visible this small
    const devicePixelRatio = Math.max(window.devicePixelRatio || 1, 2)
    const focus = you && api ? midpoint(you, api) : (you ?? api)
    const markers: Marker[] = []
    const arc: Pick<Arc, 'from' | 'to'> | undefined =
      you && api && reachedApi
        ? {from: [you.latitude, you.longitude], to: [api.latitude, api.longitude]}
        : undefined
    const flat = you && api && degreesBetween(you, api) > FLAT_ROUTE_DEGREES ? 1 : 0
    const arcAt = (progress: number): Arc[] => (arc ? [{...arc, progress}] : [])
    // The crab is drawn over the canvas in place of your dot
    if (you && !local) {
      markers.push({location: [you.latitude, you.longitude], size: 0.06, color: YOU_COLOR})
    }
    if (api) markers.push({location: [api.latitude, api.longitude], size: 0.08})
    void loadCobe()
      .then(({default: createGlobe}) => {
        if (cancelled || !focus) return
        const look = dark ? DARK_GLOBE : LIGHT_GLOBE
        const from = facing(you ?? focus)
        const to = facing(focus)
        const options: COBEOptions = {
          // cobe sizes the canvas in device pixels from these
          width: SIZE,
          height: SIZE,
          devicePixelRatio,
          ...from,
          ...look,
          mapSamples: MAP_SAMPLES,
          markerColor: API_COLOR,
          markers,
          arcs: arcAt(0),
          arcColor: API_COLOR,
          arcWidth: ARC_WIDTH,
          arcHeight: 0.3,
        }
        try {
          enlargeDots(canvas)
          const globe = createGlobe(canvas, options)
          // The globe turns from you to the way the query took while the arc draws in, and
          // stops: drawing for a moment also picks up the map texture, which cobe loads after
          // the first frame. With reduced motion it is drawn as it ends, for as long
          const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
          const duration = arc ? ARC_DELAY_MS + ARC_MS : TURN_MS
          const started = performance.now()
          let frame = 0
          const stateAt = (turned: number, drawn: number): Partial<COBEOptions> => ({
            phi: from.phi + (to.phi - from.phi) * turned,
            theta: from.theta + (to.theta - from.theta) * turned,
            flatten: flat * turned,
            mapSamples: MAP_SAMPLES + (FLAT_MAP_SAMPLES - MAP_SAMPLES) * flat * turned,
            arcWidth: ARC_WIDTH + (FLAT_ARC_WIDTH - ARC_WIDTH) * flat * turned,
            ...(arc && {arcs: arcAt(drawn)}),
          })
          // The settled picture replaces the globe as soon as the animation ends, or when the tab
          // is hidden before it has: hidden mid-way, it shows the end of it when shown again
          const settle = () => {
            // cobe builds the arcs before it takes a new arc width, so the width lands a draw late
            globe.update(stateAt(1, 1))
            globe.update(stateAt(1, 1))
            const still = stillOf(canvas)
            globe.destroy()
            destroy = undefined
            if (!still) return
            canvas.replaceWith(still)
            settledRef.current = {key, still}
          }
          const draw = (now: number) => {
            const elapsed = now - started
            globe.update(
              stateAt(
                reduceMotion ? 1 : easeOut(elapsed / TURN_MS),
                reduceMotion ? 1 : easeOut((elapsed - ARC_DELAY_MS) / ARC_MS),
              ),
            )
            canvas.dataset.ready = ''
            if (elapsed < duration) {
              frame = requestAnimationFrame(draw)
              return
            }
            settle()
          }
          frame = requestAnimationFrame(draw)
          destroy = () => {
            cancelAnimationFrame(frame)
            if (canvas.dataset.ready === undefined) globe.destroy()
            else settle()
          }
        } catch {
          // No WebGL: the globe stays blank
        }
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
      destroy?.()
      if (!settledRef.current) container.replaceChildren()
    }
  }, [api, dark, local, reachedApi, you])

  return (
    <div
      aria-hidden
      className={styles.globe}
      data-testid="vision-network-globe"
      style={{width: SIZE, height: SIZE, flexShrink: 0}}
    >
      <div ref={containerRef} style={{width: SIZE, height: SIZE}} />
      {local && you && (
        <span className={styles.crab} data-testid="vision-network-crab">
          🦀
        </span>
      )}
    </div>
  )
}

import fs from 'node:fs'

import {type Phase, PHASES} from '../config'
import {type Scheme, type ShotJob, type StateManifest, type Step, type ViewportName} from './types'

const SCHEMES: Scheme[] = ['light', 'dark']
const VIEWPORTS: ViewportName[] = ['desktop', 'mobile']
const ID = /^[a-z0-9][a-z0-9-]*$/
const STEP_KEYS = ['click', 'hover', 'focus', 'press', 'fill', 'waitFor', 'scroll', 'waitMs']

export function shotId(surface: string, state: string, scheme: Scheme, viewport: ViewportName) {
  return `${surface}.${state}--${scheme}-${viewport}`
}

export function loadManifest(file: string): StateManifest {
  const manifest = JSON.parse(fs.readFileSync(file, 'utf8')) as StateManifest
  validateManifest(manifest)
  return manifest
}

export function validateManifest(manifest: StateManifest): void {
  const problems: string[] = []
  if (manifest.version !== 1) problems.push(`unsupported version ${String(manifest.version)}`)
  const placeholders = (text: string, where: string) => {
    for (const [, name] of text.matchAll(/\{([^}]+)\}/g)) {
      if (!manifest.documents[name]) problems.push(`${where}: unknown document {${name}}`)
    }
  }
  const checkSteps = (steps: Step[] | undefined, where: string) => {
    for (const [index, step] of (steps ?? []).entries()) {
      const keys = Object.keys(step).filter((key) => STEP_KEYS.includes(key))
      if (keys.length !== 1) problems.push(`${where} step ${index}: expected one action`)
    }
  }
  const surfaceIds = new Set<string>()
  for (const surface of manifest.surfaces) {
    if (!ID.test(surface.id)) problems.push(`surface id ${surface.id} is not kebab-case`)
    if (surfaceIds.has(surface.id)) problems.push(`duplicate surface ${surface.id}`)
    surfaceIds.add(surface.id)
    if (!PHASES.includes(surface.phase)) problems.push(`${surface.id}: unknown phase`)
    const stateIds = new Set<string>()
    for (const state of surface.states) {
      const where = `${surface.id}.${state.id}`
      if (!ID.test(state.id)) problems.push(`${where}: state id is not kebab-case`)
      if (stateIds.has(state.id)) problems.push(`duplicate state ${where}`)
      stateIds.add(state.id)
      if (!state.path.startsWith('/')) problems.push(`${where}: path must start with /`)
      placeholders(state.path, where)
      checkSteps(state.steps, where)
      for (const viewport of state.viewports ?? []) {
        if (!VIEWPORTS.includes(viewport)) problems.push(`${where}: unknown viewport ${viewport}`)
      }
      for (const scheme of state.schemes ?? []) {
        if (!SCHEMES.includes(scheme)) problems.push(`${where}: unknown scheme ${scheme}`)
      }
    }
  }
  for (const walk of manifest.keyboardWalks) {
    placeholders(walk.path, `walk ${walk.id}`)
    checkSteps(walk.steps, `walk ${walk.id}`)
  }
  if (problems.length > 0) throw new Error(`invalid state manifest:\n  ${problems.join('\n  ')}`)
}

export function expandPath(manifest: StateManifest, statePath: string): string {
  return `${manifest.workspace}${statePath.replace(/\{([^}]+)\}/g, (_, name: string) => manifest.documents[name].id)}`
}

export interface ShotFilter {
  phases: Phase[]
  /** Glob-ish patterns over `surface.state` (`*` wildcard). */
  states?: string[]
  schemes?: Scheme[]
  viewports?: ViewportName[]
}

function matchesPattern(value: string, pattern: string): boolean {
  const regex = new RegExp(
    `^${pattern
      .split('*')
      .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
      .join('.*')}$`,
  )
  return regex.test(value)
}

export function selectShots(manifest: StateManifest, filter: ShotFilter): ShotJob[] {
  const jobs: ShotJob[] = []
  for (const surface of manifest.surfaces) {
    if (!filter.phases.includes(surface.phase)) continue
    for (const state of surface.states) {
      const key = `${surface.id}.${state.id}`
      if (filter.states && !filter.states.some((pattern) => matchesPattern(key, pattern))) continue
      for (const viewport of state.viewports ?? VIEWPORTS) {
        if (filter.viewports && !filter.viewports.includes(viewport)) continue
        for (const scheme of state.schemes ?? SCHEMES) {
          if (filter.schemes && !filter.schemes.includes(scheme)) continue
          jobs.push({
            id: shotId(surface.id, state.id, scheme, viewport),
            surface,
            state,
            scheme,
            viewport,
          })
        }
      }
    }
  }
  return jobs
}

// The selection in the browser: read from the address once, kept in memory, written back to the
// address and to this browser's storage on every change. Plugins read it with `useChoice`, and code
// outside React (locale bundles) with `getSelection`.

import {useSyncExternalStore} from 'react'

import {type RowDef, rowKey, type Surface, type ProjectKey} from './define'
import {ROWS} from './registry'
import {
  type Choice,
  effectiveChoice,
  baselineSetup,
  parseSelection,
  pickedSetup,
  type Selection,
  serializeSelection,
} from './selection'

const STORAGE_KEY = 'studio-design.selection'
const SETUPS_KEY = 'studio-design.setups'

export interface NamedSetup {
  name: string
  owner?: string
  search: string
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeStorage(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Private windows and blocked storage: the address still carries the selection.
  }
}

function initial(): Selection {
  if (typeof window === 'undefined') return baselineSetup()
  const fromUrl =
    window.location.search.includes('design=') || window.location.search.includes('projects=')
  if (fromUrl) {
    const fromLink = parseSelection(window.location.search, ROWS)
    // Remember the link's choice, so moving to a page without ?design= keeps it.
    writeStorage(STORAGE_KEY, serializeSelection(fromLink))
    return fromLink
  }
  // Studio's router drops unknown parameters as you move around, so the last choice is kept here too.
  const saved = readStorage<string>(STORAGE_KEY, '')
  return parseSelection(saved, ROWS)
}

let selection: Selection = initial()
const listeners = new Set<() => void>()

export function getSelection(): Selection {
  return selection
}

export function setSelection(next: Selection | ((prev: Selection) => Selection)) {
  selection = typeof next === 'function' ? next(selection) : next
  if (typeof window !== 'undefined') {
    const search = serializeSelection(selection, window.location.search)
    writeStorage(STORAGE_KEY, serializeSelection(selection))
    const url = `${window.location.pathname}${search}${window.location.hash}`
    window.history.replaceState(window.history.state, '', url)
  }
  for (const listener of listeners) listener()
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useSelection(): Selection {
  return useSyncExternalStore(subscribe, getSelection, getSelection)
}

export function setChoice(row: RowDef, choice: Choice) {
  setSelection((prev) => ({...prev, choices: {...prev.choices, [rowKey(row.row)]: choice}}))
}

export function toggleProject(project: ProjectKey) {
  setSelection((prev) => ({
    ...prev,
    projects: prev.projects.includes(project)
      ? prev.projects.filter((p) => p !== project)
      : [...prev.projects, project],
  }))
}

export function resolveClash(surface: Surface, resolution: 'both' | ProjectKey) {
  setSelection((prev) => ({...prev, clashes: {...prev.clashes, [surface]: resolution}}))
}

export function applyBaseline() {
  setSelection(baselineSetup())
}

export function applyPicked() {
  setSelection((prev) => pickedSetup(ROWS, prev.projects))
}

/** The choice to render for one row, after projects switched off and clashes shown as one. */
export function useChoice(row: RowDef): Choice {
  const current = useSelection()
  return effectiveChoice(current, ROWS, row)
}

/** The same, outside React. */
export function getChoice(row: RowDef): Choice {
  return effectiveChoice(selection, ROWS, row)
}

export function linkToSetup(): string {
  if (typeof window === 'undefined') return ''
  return `${window.location.origin}${window.location.pathname}${serializeSelection(selection)}`
}

// Named setups live in this browser only for now; a shared store for them is a Later feature.
export function listSetups(): NamedSetup[] {
  return typeof window === 'undefined' ? [] : readStorage<NamedSetup[]>(SETUPS_KEY, [])
}

export function saveSetup(name: string) {
  const setups = listSetups().filter((s) => s.name !== name)
  writeStorage(SETUPS_KEY, [...setups, {name, search: serializeSelection(selection)}])
  for (const listener of listeners) listener()
}

export function applySetup(setup: NamedSetup) {
  setSelection(parseSelection(setup.search, ROWS))
}

export function deleteSetup(name: string) {
  writeStorage(
    SETUPS_KEY,
    listSetups().filter((s) => s.name !== name),
  )
  for (const listener of listeners) listener()
}

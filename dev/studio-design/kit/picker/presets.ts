// The picker's presets, as the old studio's preset bar had them: Baseline, Picked and one audience
// view per rollout stage are shared (they come from the registry), saved setups are this browser's
// own. An audience view sets every row to what that audience sees today, across every project. The active preset is the one
// last applied; "modified" means the selection no longer matches it. [ and ] step through them.

import {useSyncExternalStore} from 'react'

import {BASE_TITLE} from '../baseline'
import {ROWS} from '../options/registry'
import {
  audienceSetup,
  baselineSetup,
  parseSelection,
  pickedSetup,
  serializeSelection,
} from '../options/selection'
import {
  applySetup,
  deleteSetup,
  getSelection,
  listSetups,
  saveSetup,
  setSelection,
  subscribe,
} from '../options/store'
import {STAGE_AUDIENCE, STAGE_TITLES, STAGES} from '../rollout/stages'

export interface Preset {
  id: string
  name: string
  search: string
  /** Saved in this browser (can be updated and deleted); Baseline, Picked and the audience views are shared. */
  mine: boolean
  /** For an audience view: who that is. */
  hint?: string
}

/** The audience views, widest first: what everyone sees (GA) down to what staff see (Internal). */
function audiencePresets(): Preset[] {
  return [...STAGES].reverse().map((stage) => ({
    id: `stage:${stage}`,
    name: STAGE_TITLES[stage],
    search: serializeSelection(audienceSetup(ROWS, stage)),
    mine: false,
    hint: STAGE_AUDIENCE[stage],
  }))
}

/** Names a saved setup cannot take. */
const SHARED_NAMES = new Set([BASE_TITLE, 'Picked', ...STAGES.map((s) => STAGE_TITLES[s])])

export function listPresets(): Preset[] {
  return [
    {id: 'baseline', name: BASE_TITLE, search: serializeSelection(baselineSetup()), mine: false},
    {id: 'picked', name: 'Picked', search: serializeSelection(pickedSetup(ROWS)), mine: false},
    ...audiencePresets(),
    ...listSetups().map((s) => ({
      id: `mine:${s.name}`,
      name: s.name,
      search: s.search,
      mine: true,
    })),
  ]
}

let activeId: string | null = null
let revision = 0
const listeners = new Set<() => void>()
const notify = () => {
  revision += 1
  for (const listener of listeners) listener()
}

/** The preset in force: the one last applied, else the first whose setup is exactly this one, else Baseline. */
export function activePreset(): Preset {
  const presets = listPresets()
  const search = serializeSelection(getSelection())
  return (
    presets.find((p) => p.id === activeId) ?? presets.find((p) => p.search === search) ?? presets[0]
  )
}

export function isModified(): boolean {
  return activePreset().search !== serializeSelection(getSelection())
}

export function applyPreset(id: string) {
  const preset = listPresets().find((p) => p.id === id)
  if (!preset) return
  activeId = id
  if (preset.mine) applySetup({name: preset.name, search: preset.search})
  else setSelection(parseSelection(preset.search, ROWS))
  notify()
}

export function stepPreset(step: 1 | -1) {
  const presets = listPresets()
  const at = presets.findIndex((p) => p.id === activePreset().id)
  applyPreset(presets[(at + step + presets.length) % presets.length].id)
}

/** Saves the selection under a name; returns a problem to show, or null. */
export function savePresetAs(name: string): string | null {
  const trimmed = name.trim()
  if (!trimmed) return 'Give it a name'
  if (SHARED_NAMES.has(trimmed)) return 'That name is taken by a shared preset'
  saveSetup(trimmed)
  activeId = `mine:${trimmed}`
  notify()
  return null
}

export function updatePreset() {
  const preset = activePreset()
  if (!preset.mine) return
  saveSetup(preset.name)
  notify()
}

export function deletePreset(id: string) {
  const preset = listPresets().find((p) => p.id === id)
  if (!preset?.mine) return
  deleteSetup(preset.name)
  if (activeId === id) activeId = null
  notify()
}

// One subscribe and one snapshot function for every reader, both stable.
function subscribePresets(listener: () => void): () => void {
  listeners.add(listener)
  const off = subscribe(listener)
  return () => {
    listeners.delete(listener)
    off()
  }
}

const presetSnapshot = () => `${revision}|${activeId}|${serializeSelection(getSelection())}`
const serverSnapshot = () => ''

/** The bar's state for one snapshot. Takes the snapshot so a memoising compiler recomputes it. */
function presetState(_snapshot: string): {active: Preset; modified: boolean; presets: Preset[]} {
  return {active: activePreset(), modified: isModified(), presets: listPresets()}
}

/** Re-renders on a selection change or a preset change. */
export function usePresetState(): {active: Preset; modified: boolean; presets: Preset[]} {
  // The React Compiler caches a call with no reactive input for the component's whole life, so the
  // state is derived from the snapshot (its input), not read beside it. Reading it beside it kept the
  // pill on the preset the window opened with.
  return presetState(useSyncExternalStore(subscribePresets, presetSnapshot, serverSnapshot))
}

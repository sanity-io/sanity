import {getOption, useOption} from '../options/store'

/** The base document's name in each place: the pill that is always on screen, menus, the version inventory, and "Back to …". */
export interface BaseNames {
  pill: string
  menu: string
  inventory: string
  back: string
  /** Before a bundle, "Base · Drafts" (Create version's Start from). */
  short: string
  /** The inventory row's subtitle for the base, after the date. None: the row lists its changed fields like any other. */
  detail?: string
}

const SERVED = 'Default · served when no variant matches'

const NAMES: Record<string, BaseNames> = {
  // B and D drop the row subtitle "Base document" ("Default" over "Base document" says two names); C says "Default content".
  // A, as today: the document pill's clear link says "Back to All users (Default)", the banner "Back to All users". One `back` keeps the first.
  a: {
    pill: 'All users',
    menu: 'All users (Default)',
    inventory: 'Base · all visitors',
    back: 'All users (Default)',
    short: 'Base',
    detail: 'Base document',
  },
  b: {pill: 'Base', menu: 'Base', inventory: 'Base', back: 'Base', short: 'Base'},
  // C (signed off 29 Oct): the inventory row reads "Default" over "Default content" (team call, 29 Oct).
  c: {
    pill: 'Default',
    menu: 'Default',
    inventory: 'Default',
    back: 'Default',
    short: 'Default',
    detail: 'Default content',
  },
  d: {pill: 'Default', menu: SERVED, inventory: SERVED, back: 'Default', short: 'Default'},
}

function namesFor(option: string): BaseNames {
  return NAMES[option] ?? NAMES.a
}

/** The names now, outside React (model code). Components use `useBaseNames`, which re-renders when C15 changes. */
export function baseNames(): BaseNames {
  return namesFor(getOption('c15'))
}

export function useBaseNames(): BaseNames {
  return namesFor(useOption('c15'))
}

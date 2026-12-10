// CV-T2.1 Base document name. Runs on main with no seam: Studio's locale bundles are a public API,
// so each option overrides the two strings that name the base document. Core reads its strings
// once, when the namespace loads, so the studio reloads itself when this row's choice changes.

import {defineLocaleResourceBundle} from 'sanity/i18n'

import {type Choice} from '../../kit/options/selection'
import {getChoice, subscribe} from '../../kit/options/store'
import {localizationRows} from './rows'

const ROW = localizationRows[0]

/** The navbar pill and the version menus, per option. Baseline and C are what the baseline ships: no override. */
const NAMES: Partial<Record<Choice, {pill: string; menu: string}>> = {
  A: {pill: 'All users', menu: 'All users (Default)'},
  B: {pill: 'Base', menu: 'Base'},
  D: {pill: 'Default', menu: 'Default · served when no variant matches'},
}

let watching = false
function reloadOnChange() {
  if (watching || typeof window === 'undefined') return
  watching = true
  const loaded = getChoice(ROW)
  subscribe(() => {
    if (getChoice(ROW) !== loaded) window.location.reload()
  })
}

export const baseNameBundle = defineLocaleResourceBundle({
  locale: 'en-US',
  namespace: 'studio',
  resources: async () => {
    reloadOnChange()
    const names = NAMES[getChoice(ROW)]
    const none: Record<string, string> = {}
    return names
      ? {'navbar.variant.default': names.pill, 'document-group.base-variant': names.menu}
      : none
  },
})

// Localization (Variants GA, E0 and up): its rows, in Figma order. Pure data: ./plugin.tsx reads
// the choices, and scripts/check.mts checks these entries.
//
// Why the base document's name sits here: on an E0 plan, localization is the only use of variants,
// so the base document's name is first met as the source-language document. Personalization reads
// the same strings; move the row if the Figma file puts it elsewhere.

import {defineRow} from '../../kit/options/define'

const FIGMA = 'https://www.figma.com/design/TbGkX3XZhsocoSNA4SYQR2/?node-id='

export const localizationRows = [
  defineRow({
    row: 'CV-T2.1',
    project: 'lo',
    track: 'T2 · Document header',
    title: 'Base document name',
    surfaces: ['navbar', 'document-header', 'version-inventory'],
    baseline: {
      summary:
        '"Default" in the navbar pill, the version menus and the inventory: the version every visitor gets unless a variant matches them.',
    },
    options: [
      {
        letter: 'A',
        title: 'Three names',
        summary: 'Pill "All users", menus "All users (Default)". The names before the 29 Oct call.',
        status: 'lineage',
        seams: [],
        links: {figma: `${FIGMA}1386-4545`},
        lineage: {
          round: 'Base document name',
          date: '2026-10-29',
          won: 'C · Default',
          why: 'Three names for one thing, and "all users" is not accurate: a visitor who matches a variant does not get the base.',
        },
        portedFrom: 'C15 A, Base document name (variants-design-studio)',
      },
      {
        letter: 'B',
        title: 'Base',
        summary:
          '"Base" everywhere. The model\'s word: short and accurate, but it says little on its own.',
        status: 'lineage',
        seams: [],
        links: {figma: `${FIGMA}1386-4545`},
        lineage: {
          round: 'Base document name',
          date: '2026-10-29',
          won: 'C · Default',
          why: 'Says little to an editor in a pill that is always on screen.',
        },
        portedFrom: 'C15 B, Base document name (variants-design-studio)',
      },
      {
        letter: 'C',
        title: 'Default',
        summary: '"Default" everywhere. Shipped: it is what the baseline shows.',
        status: 'shipped',
        seams: [],
        links: {figma: `${FIGMA}1386-4545`},
        portedFrom: 'C15 C, Base document name (variants-design-studio)',
      },
      {
        letter: 'D',
        title: 'Default, explained where there is room',
        summary:
          'Pill "Default". Menus: "Default · served when no variant matches", which says when a visitor gets it.',
        status: 'exploring',
        seams: [],
        links: {figma: `${FIGMA}1386-4545`},
        portedFrom: 'C15 D, Base document name (variants-design-studio)',
      },
    ],
  }),
]

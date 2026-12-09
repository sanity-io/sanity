// Field-level variants: its rows, one per goal, each with several ways to reach it. Pure data:
// ./FieldSync.tsx reads the choices, and scripts/check.mts checks these entries. Decided 9 Dec 2026:
// after GA, with Localization in Q2 2027, and not only for locales, so the rows sit in
// Personalization next to C9 Field marks. The sync data is faked in this browser (mockLake.ts)
// against the contract in contract.ts.

import {defineRow} from '../../kit/options/define'

const FIGMA = 'https://www.figma.com/design/TbGkX3XZhsocoSNA4SYQR2/?node-id='

export const fieldLevelRows = [
  defineRow({
    row: 'CV-T5.2',
    project: 'pe',
    track: 'CV-T5',
    title: 'Field states in a variant',
    surfaces: ['form'],
    baseline: {
      summary:
        'No sync. A variant is a full copy: a change to the base never reaches it, and the C9 field marks only say where it differs.',
    },
    options: [
      {
        letter: 'A',
        title: 'Quiet marks',
        summary:
          'Flow A of the 23 Sep depth pass. Synced fields stay quiet. A banner says the rule once; a field with its own value gets a purple bar, its state, the base value under it and Reset to base; a locked field shows its lock. Show only changes hides what follows the base.',
        status: 'exploring',
        seams: [],
        links: {figma: `${FIGMA}46-196764`},
      },
      {
        letter: 'B',
        title: 'A state on every field',
        summary:
          'Every field says its state, Synced included, with one Sync menu: Reset to base, Copy from another variant, Keep this value. Nothing to learn, more to read.',
        status: 'exploring',
        seams: [],
        links: {figma: `${FIGMA}46-196474`},
      },
      {
        letter: 'C',
        title: 'Gutter links',
        summary:
          'No words in the form. A link in the left gutter of each field: joined when it follows the base, broken when it has its own value, a lock when locked. Pressing it opens the state, the base value and the actions.',
        status: 'exploring',
        seams: [],
        links: {figma: `${FIGMA}46-196474`},
      },
    ],
  }),
  defineRow({
    row: 'DS-FLB',
    project: 'pe',
    track: 'CV-T5',
    title: 'Fan-out on the base',
    surfaces: ['form'],
    baseline: {
      summary: 'The base shows nothing about its variants; each variant is opened one at a time.',
    },
    options: [
      {
        letter: 'A',
        title: 'Count and popover',
        summary:
          "Flow D. A field that variants changed says Changed in N variants, quiet when none did. It opens one popover: every variant's value with Reset, Reset all, a rule, and Lock this field, which asks what to do with the variants that already changed.",
        status: 'exploring',
        seams: [],
        links: {figma: `${FIGMA}46-198431`},
      },
      {
        letter: 'B',
        title: 'Inline under the field',
        summary:
          'The same count opens a compact list in place under the field: variant, state, value, Reset. The rule is a small menu beside it. Variation is read inside the field, next to the base value.',
        status: 'exploring',
        seams: [],
        links: {figma: `${FIGMA}46-198431`},
      },
      {
        letter: 'C',
        title: 'Compare every variant',
        summary:
          "The count opens a dialog with one row per variant of this field: value, state, Reset. Bulk Reset and Lock sit in its footer. Andrej's field-centric compare from the calls.",
        status: 'exploring',
        seams: [],
        links: {figma: `${FIGMA}46-198431`},
      },
    ],
  }),
]

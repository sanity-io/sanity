// Field-level variants (CV-T5.2): its rows. Pure data: ./index.ts reads the choices, and
// scripts/check.mts checks these entries. Decided 9 Dec 2026: after GA, with Localization in Q2 2027.
// The sync data is faked in this browser (mockLake.ts) against the contract in contract.ts.

import {defineRow} from '../../kit/options/define'

const FIGMA = 'https://www.figma.com/design/TbGkX3XZhsocoSNA4SYQR2/?node-id='

export const fieldLevelRows = [
  defineRow({
    row: 'CV-T5.2',
    project: 'lo',
    track: 'CV-T5',
    title: 'Field states and sync',
    surfaces: ['form'],
    baseline: {
      summary:
        'No sync. A variant is a full copy: a change to the base never reaches it, and the C9 field marks only say where it differs.',
    },
    options: [
      {
        letter: 'A',
        title: 'States and sync, in the variant',
        summary:
          'Every field of a variant says whether it follows the base: Synced, Changed, Locked by base, Needs value, Base changed or Syncs on publish. Editing a synced field unsyncs it; a menu re-syncs it from the base or another variant. Sync data is faked in this browser.',
        status: 'exploring',
        seams: [],
        links: {figma: `${FIGMA}46-196474`},
      },
      {
        letter: 'B',
        title: 'A, plus variation inside the field, from the base',
        summary:
          "A, and on the base every field shows how it varies: Synced in all, or Varies in 2 of 4, opening each variant's value inside the field. The base owner sets the rule per field: Sync, Lock for all, or Needs value per dimension.",
        status: 'exploring',
        seams: [],
        links: {figma: `${FIGMA}46-173698`},
      },
    ],
  }),
]

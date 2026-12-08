// Change Legibility: its rows. Pure data: ./index.tsx reads the choices, and scripts/check.mts
// checks these entries. DS- rows are questions from the old design studio that the Figma file has
// not numbered yet.

import {defineRow} from '../../kit/options/define'

const OLD_FIGMA = 'https://www.figma.com/design/C1T4EUScc9PMf5tqNo09Qs'

export const changeLegibilityRows = [
  defineRow({
    row: 'DS-FM',
    project: 'cl',
    track: 'E9 · Compare and review',
    title: 'Field marks',
    surfaces: ['form'],
    baseline: {
      summary:
        'Field marks as #15909 ships them: a change bar on a field that differs from the published version.',
      pr: 'https://github.com/sanity-io/sanity/pull/15909',
    },
    options: [
      {
        letter: 'B',
        title: 'Complete marks',
        summary:
          'Every field, array item and block that differs gets a mark in the right gutter with its kind as a word (Changed, Differs, Added, Removed, Moved), against the published version at the same address and, for a variant, against the base.',
        status: 'exploring',
        seams: [],
        links: {figma: OLD_FIGMA},
        portedFrom: 'Field marks (E9) B (variants-design-studio)',
      },
      {
        letter: 'C',
        title: 'Complete marks and peek',
        summary:
          'The same marks; pressing one opens a peek with the value before and after, and a way into the comparison.',
        status: 'exploring',
        seams: [],
        links: {figma: OLD_FIGMA},
        portedFrom: 'Field marks (E9) C (variants-design-studio)',
      },
    ],
  }),
]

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
  defineRow({
    row: 'DS-LM',
    project: 'cl',
    track: 'E9 · Compare and review',
    title: 'List mark',
    surfaces: ['document-list'],
    baseline: {
      summary: "The list row's icon, with #15884's dots.",
      pr: 'https://github.com/sanity-io/sanity/pull/15884',
    },
    options: [
      {
        letter: 'B',
        title: 'Purple diamond',
        summary:
          'One purple variant diamond on the rows that have a version for the chosen variant.',
        status: 'exploring',
        seams: ['documentListItem'],
        links: {figma: OLD_FIGMA},
        portedFrom: 'List mark B (variants-design-studio)',
      },
      {
        letter: 'C',
        title: 'Purple side rule',
        summary:
          'A purple side rule and a light purple tint on the rows that have a version for the chosen variant.',
        status: 'exploring',
        seams: ['documentListItem'],
        links: {figma: OLD_FIGMA},
        portedFrom: 'List mark C (variants-design-studio)',
      },
    ],
  }),
  defineRow({
    row: 'DS-LF',
    project: 'cl',
    track: 'E9 · Compare and review',
    title: 'List flyout',
    surfaces: ['document-list'],
    baseline: {
      summary: "#15884's dots flyout on each list row.",
      pr: 'https://github.com/sanity-io/sanity/pull/15884',
    },
    options: [
      {
        letter: 'B',
        title: 'Chevron flyout',
        summary: 'A chevron on the row opens a flyout with the versions and Open beside.',
        status: 'exploring',
        seams: ['documentListItem'],
        links: {figma: OLD_FIGMA},
        portedFrom: 'List flyout B (variants-design-studio)',
      },
      {
        letter: 'C',
        title: 'Chevron + Cmd-click',
        summary: 'B, plus Cmd-click anywhere on a row opens the document beside the current one.',
        status: 'exploring',
        seams: ['documentListItem'],
        links: {figma: OLD_FIGMA},
        portedFrom: 'List flyout C (variants-design-studio)',
      },
    ],
  }),
  defineRow({
    row: 'DS-RP',
    project: 'cl',
    track: 'E9 · Compare and review',
    title: 'Review pass',
    surfaces: ['document-list'],
    baseline: {
      summary: 'No review pass in the list.',
    },
    options: [
      {
        letter: 'B',
        title: 'Differs word + header',
        summary:
          'With a variant chosen: Differs on each row that differs from the base, and a header count with Review.',
        status: 'exploring',
        seams: ['documentListItem'],
        links: {figma: OLD_FIGMA},
        portedFrom: 'Review pass B (variants-design-studio)',
      },
      {
        letter: 'C',
        title: 'Pass held in the list',
        summary:
          'B, plus the pass is held in the list: Document 3 of 7 that differ, Next changed document, End review, and Looked at.',
        status: 'exploring',
        seams: ['documentListItem'],
        links: {figma: OLD_FIGMA},
        portedFrom: 'Review pass C (variants-design-studio)',
      },
    ],
  }),
  defineRow({
    row: 'DS-RS',
    project: 'cl',
    track: 'E9 · Compare and review',
    title: 'Review sets in the list',
    surfaces: ['document-list'],
    baseline: {
      summary: 'No review sets in the list.',
    },
    options: [
      {
        letter: 'B',
        title: 'Release against published',
        summary:
          'With a release as the global perspective: a line above the list, release, N documents, X differ from published, Y new.',
        status: 'exploring',
        seams: ['documentListItem'],
        links: {figma: OLD_FIGMA},
        portedFrom: 'Review sets B (variants-design-studio)',
      },
      {
        letter: 'C',
        title: 'Release, and changed since',
        summary: 'B, plus Changed since 7 days ago: the documents edited since then.',
        status: 'exploring',
        seams: ['documentListItem'],
        links: {figma: OLD_FIGMA},
        portedFrom: 'Review sets C (variants-design-studio)',
      },
    ],
  }),
]

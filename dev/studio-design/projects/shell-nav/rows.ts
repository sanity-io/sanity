// Shell and Navigation: its rows. Pure data: ./index.tsx reads the choices, and scripts/check.mts
// checks these entries. DS- rows are questions from the old design studio that the Figma file has
// not numbered yet.

import {defineRow} from '../../kit/options/define'

const OLD_FIGMA = 'https://www.figma.com/design/C1T4EUScc9PMf5tqNo09Qs'

export const shellNavRows = [
  defineRow({
    row: 'DS-DT',
    project: 'sn',
    track: 'E9 · Compare and review',
    title: 'Document tabs',
    surfaces: ['document-list', 'document-header'],
    baseline: {
      summary: 'One document per pane, no tabs: opening another document replaces the pane.',
    },
    options: [
      {
        letter: 'B',
        title: 'Tabs (F4)',
        summary:
          'A second document from the list or a reference opens as a tab; the list folds into a breadcrumb; tabs switch, close, reorder and split beside the active one. One Tab stop, arrows between tabs, Enter, Delete.',
        status: 'exploring',
        seams: [],
        links: {figma: OLD_FIGMA},
        portedFrom: 'Document tabs B (variants-design-studio)',
      },
      {
        letter: 'C',
        title: 'Breadcrumb only (F1)',
        summary: 'No tabs: the list folds into a breadcrumb above the open document.',
        status: 'exploring',
        seams: [],
        links: {figma: OLD_FIGMA},
        portedFrom: 'Document tabs C (variants-design-studio)',
      },
    ],
  }),
  defineRow({
    row: 'DS-NV',
    project: 'sn',
    track: 'E9 · Compare and review',
    title: 'Navbar layout',
    surfaces: ['navbar'],
    baseline: {
      summary:
        'The navbar as #15831 ships it: workspace and search left, tools centred, perspective and account right.',
      pr: 'https://github.com/sanity-io/sanity/pull/15831',
    },
    options: [
      {
        letter: 'B',
        title: 'Tools left',
        summary:
          'One row: workspace, then the tools from the left, then search, Create and the perspective controls on the right. CSS only, no change to core.',
        status: 'exploring',
        seams: [],
        links: {figma: OLD_FIGMA},
        portedFrom: 'Navbar layout B (variants-design-studio)',
      },
    ],
  }),
]

// Personalization (Variants GA, E1 and up): its rows, in Figma order. Pure data: the plugin in
// ./plugin.tsx reads the choices, and scripts/check.mts checks these entries.
//
// Row numbers follow the Content Variants file's track pages (TbGkX3XZhsocoSNA4SYQR2) as listed in
// docs/initiatives/content-variants/figma-restructure. Letters are kept from the old studio's
// components (C10, C11, C12) until each row is redrawn in Figma; check both against the file.

import {defineRow} from '../../kit/options/define'

const OLD_FIGMA = 'https://www.figma.com/design/C1T4EUScc9PMf5tqNo09Qs'
const FIGMA = 'https://www.figma.com/design/TbGkX3XZhsocoSNA4SYQR2/?node-id='

export const personalizationRows = [
  defineRow({
    row: 'CV-T2.3',
    project: 'pe',
    track: 'T2 · Document header',
    title: 'Version menu order',
    surfaces: ['document-header'],
    baseline: {
      summary:
        'The rows of the version menus in the order the data gives them: the versions of the document, then the ones it has not.',
    },
    options: [
      {
        letter: 'A',
        title: 'Sorted',
        summary:
          'One rule for every version menu: Published, then Drafts, then open releases by date (ASAP first, undecided last), then scheduled releases. The base before its variants, versions the document has before the ones it has not, ties A to Z.',
        status: 'exploring',
        seams: ['versionMenuOrder'],
        links: {figma: `${FIGMA}1386-4548`},
        portedFrom: 'C12 B, Version sorting (variants-design-studio)',
      },
    ],
  }),
  defineRow({
    row: 'CV-T3.8',
    project: 'pe',
    track: 'T3 · Across documents',
    title: 'Create at an address',
    surfaces: ['navbar', 'document-list'],
    baseline: {
      summary:
        'Picking a type in the navbar "+" or a list pane\'s "+" opens a blank document of that type in the current perspective.',
    },
    options: [
      {
        letter: 'A',
        title: 'Address picker',
        summary:
          'Picking a type opens a small form beside the type list: Type, Variant, Add to and Start from, set to the current perspective. Create document makes the document at that address and opens it there.',
        status: 'exploring',
        seams: ['newDocumentAddress'],
        links: {figma: `${FIGMA}1536-45543`},
        portedFrom: 'C10 B, Create pattern (variants-design-studio)',
      },
    ],
  }),
  defineRow({
    row: 'CV-T4.3',
    project: 'pe',
    track: 'T4 · Variants tool',
    title: 'Definition page header',
    surfaces: ['tool-page'],
    baseline: {
      summary:
        'One column: the title, when it was made, the description, then a Targeting block that reads each condition as a sentence joined by "and", and the priority.',
      pr: 'https://github.com/sanity-io/sanity/pull/16937',
    },
    options: [
      {
        letter: 'A',
        title: 'Two panels',
        summary:
          'The page before #16937: title and description on the left, a "Variant definition" panel and a "Details" panel (total documents, unpublished changes, priority, created) on the right, both grey.',
        status: 'lineage',
        seams: ['variantDetailHeader'],
        links: {figma: `${FIGMA}1194-53547`},
        lineage: {
          round: 'Detail page review',
          date: '2026-10-26',
          won: 'B · Targeting as sentences',
          why: 'Two grey boxes with no clear difference, counts without a use, panels read right to left, and AND or OR between conditions invisible.',
        },
        portedFrom: 'C11 A, Variant detail header (variants-design-studio)',
      },
      {
        letter: 'B',
        title: 'Targeting as sentences',
        summary:
          'Conditions as sentences ("Audience is members") joined by "and", the priority under them, only text pairs that pass 4.5:1. Shipped as Baseline.',
        status: 'shipped',
        seams: [],
        links: {
          figma: `${FIGMA}1194-53547`,
          pr: 'https://github.com/sanity-io/sanity/pull/16937',
        },
        portedFrom: 'C11 B, Variant detail header (variants-design-studio)',
      },
    ],
  }),
  defineRow({
    row: 'DS-C13',
    project: 'pe',
    track: 'T3 · Across documents',
    title: 'Add variant entry points',
    surfaces: ['navbar', 'document-list', 'document-header'],
    baseline: {
      summary:
        'No extra way in: a variant is made from the version inventory (Manage versions) only.',
    },
    options: [
      {
        letter: 'A',
        title: 'All',
        summary:
          '"Add variant" in the document actions right after Publish, and "<Type> as a variant…" in the navbar "+" and every list pane\'s "+". Both open the document with its version inventory, where Create variant is; "as a variant…" saves a draft first, since a variant is a version of a document that exists.',
        status: 'exploring',
        seams: [],
        links: {figma: 'https://www.figma.com/design/C1T4EUScc9PMf5tqNo09Qs'},
        portedFrom: 'C13 B, Add variant entry points (variants-design-studio)',
      },
    ],
  }),
  defineRow({
    row: 'DS-C9',
    project: 'pe',
    track: 'T5 · Field marks',
    title: 'Field marks in portable text',
    surfaces: ['form'],
    baseline: {
      summary: 'Field-level marks as #15909 ships them.',
      pr: 'https://github.com/sanity-io/sanity/pull/15909',
    },
    options: [
      {
        letter: 'B',
        title: 'Block-level portable text',
        summary:
          'In a variant, a portable text block that differs from the base gets the variant diamond in the gutter, with a tooltip.',
        status: 'exploring',
        seams: [],
        links: {figma: 'https://www.figma.com/design/C1T4EUScc9PMf5tqNo09Qs'},
        portedFrom: 'C9 B, Field marks (variants-design-studio)',
      },
      {
        letter: 'C',
        title: 'Block-level and removed items',
        summary:
          'The block marks of B, and under an array field a note for each item the base has that the variant removed.',
        status: 'exploring',
        seams: [],
        links: {figma: 'https://www.figma.com/design/C1T4EUScc9PMf5tqNo09Qs'},
        portedFrom: 'C9 C, Field marks (variants-design-studio)',
      },
    ],
  }),
  defineRow({
    row: 'DS-C3',
    project: 'pe',
    track: 'T3 · Document list',
    title: 'Document list overlay',
    surfaces: ['document-list'],
    baseline: {
      summary:
        "Core's status dots on each row, with the hover flyout #15884 adds: one line per version.",
      pr: 'https://github.com/sanity-io/sanity/pull/15884',
    },
    options: [
      {
        letter: 'A',
        title: 'v1 read-only popover',
        summary:
          'A 25px versions control on every row. Hover or focus opens a read-only popover; a click opens the document with its versions.',
        status: 'exploring',
        seams: ['documentListItem'],
        links: {figma: OLD_FIGMA},
        portedFrom: 'C3 A (variants-design-studio)',
      },
      {
        letter: 'B',
        title: 'v2 flyout menu',
        summary:
          'The same control; its flyout has clickable version rows and stays open while the pointer travels to it.',
        status: 'exploring',
        seams: ['documentListItem'],
        links: {figma: OLD_FIGMA},
        portedFrom: 'C3 B (variants-design-studio)',
      },
      {
        letter: 'C',
        title: 'Dot as control',
        summary: 'No icon: the state dot is the control and opens the popover.',
        status: 'exploring',
        seams: ['documentListItem'],
        links: {figma: OLD_FIGMA},
        portedFrom: 'C3 C (variants-design-studio)',
      },
      {
        letter: 'D',
        title: 'Grouped list',
        summary:
          'With a variant chosen in the navbar, the list is in two sections: Has variant, and No variant for this perspective (collapsible). Rows carry the A control.',
        status: 'exploring',
        seams: ['documentListItem'],
        links: {figma: OLD_FIGMA},
        portedFrom: 'C3 D (variants-design-studio)',
      },
      {
        letter: 'E',
        title: 'Grouped list + flyout',
        summary: 'D and B together: the grouped list, and each row opens the v2 flyout.',
        status: 'exploring',
        seams: ['documentListItem'],
        links: {figma: OLD_FIGMA},
        portedFrom: 'C3 E (variants-design-studio)',
      },
      {
        letter: 'F',
        title: 'Contained tile',
        summary:
          'A tile only on documents with more than a base version: the state or release dot and the variant diamond beside the icon. A base-only document shows its dot alone.',
        status: 'exploring',
        seams: ['documentListItem'],
        links: {figma: OLD_FIGMA},
        portedFrom: 'C3 F, open beta B (variants-design-studio)',
      },
      {
        letter: 'H',
        title: 'Grouped by definition',
        summary:
          'With a variant chosen, one section per matching definition in Content Lake rank order, then a last section for the base.',
        status: 'exploring',
        seams: ['documentListItem'],
        links: {figma: OLD_FIGMA},
        portedFrom: 'C3 H, GA (variants-design-studio)',
      },
    ],
  }),
  defineRow({
    row: 'DS-MS',
    project: 'pe',
    track: 'T3 · Document list',
    title: 'Version mark on a selected row',
    surfaces: ['document-list'],
    baseline: {
      summary:
        'The version mark as the list draws it: on the blue selected row the purple dot is hard to see. Shows with C3 A, B, C or F.',
    },
    options: [
      {
        letter: 'B',
        title: 'White halo',
        summary: 'The tile stays; the dot sits in a larger white disc.',
        status: 'exploring',
        seams: ['documentListItem'],
        links: {figma: OLD_FIGMA},
        portedFrom: 'Version mark on a selected row B (variants-design-studio)',
      },
      {
        letter: 'C',
        title: 'Inverse mark',
        summary:
          'No tile: the icon is white on the blue, outlined in white; the dot keeps a white disc.',
        status: 'exploring',
        seams: ['documentListItem'],
        links: {figma: OLD_FIGMA},
        portedFrom: 'Version mark on a selected row C (variants-design-studio)',
      },
      {
        letter: 'D',
        title: 'Solid tile',
        summary:
          'The tile fills with the variant colour and the icon turns white; the dot gets a white ring.',
        status: 'exploring',
        seams: ['documentListItem'],
        links: {figma: OLD_FIGMA},
        portedFrom: 'Version mark on a selected row D (variants-design-studio)',
      },
    ],
  }),
]

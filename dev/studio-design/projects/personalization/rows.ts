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
    row: 'DS-C1',
    project: 'pe',
    track: 'T1 · Navbar',
    title: 'Perspective bar',
    surfaces: ['navbar'],
    baseline: {
      summary:
        "Two controls, as #15831 ships them: the Variants chip, then the state chip (Drafts, Published or a release). Each chip is one button that opens its menu. This is the old studio's B.",
      pr: 'https://github.com/sanity-io/sanity/pull/15831',
    },
    options: [
      {
        letter: 'A',
        title: 'One control',
        summary:
          'Only the state chip. Its menu gains "View as…", which opens the address row under the navbar: "Showing", the state, the chosen audience as a chip with a cross, and Clear. The chip names the audience after the state ("Drafts, Students"). Choosing sets the real variant.',
        status: 'exploring',
        seams: ['perspectiveMenu'],
        links: {figma: 'https://www.figma.com/design/C1T4EUScc9PMf5tqNo09Qs'},
        portedFrom: 'C1 A, Perspective bar (variants-design-studio)',
      },
      {
        letter: 'D',
        title: 'Grouped section',
        summary:
          'The two chips in one grey section that is the global perspective, led by an outline cube. The base says the state: Drafts yellow, Published green, a release neutral. The state chip is one button that opens its menu.',
        status: 'exploring',
        seams: ['perspectiveMenu'],
        links: {figma: 'https://www.figma.com/design/C1T4EUScc9PMf5tqNo09Qs'},
        portedFrom: 'C1 D, Perspective bar (variants-design-studio)',
      },
      {
        letter: 'E',
        title: 'Grouped section, split state control',
        summary:
          'The section of D with a Releases tool link before the state chip (tooltip "View scheduling"), so the state has two targets side by side. Today\'s chip has no split form, so the link is its own button here; in the old studio the icon and label were the link.',
        status: 'exploring',
        seams: ['perspectiveMenu'],
        links: {figma: 'https://www.figma.com/design/C1T4EUScc9PMf5tqNo09Qs'},
        portedFrom: 'C1 E, Perspective bar (variants-design-studio)',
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
    row: 'DS-C7',
    project: 'pe',
    track: 'T6 · Banners',
    title: 'Banners',
    surfaces: ['document-header'],
    baseline: {
      summary:
        'The banners #15955 and #15964 ship: one caution banner when the document has no version of the chosen variant here, with Create version.',
      pr: 'https://github.com/sanity-io/sanity/pull/15955',
    },
    options: [
      {
        letter: 'A',
        title: 'Explicit banner',
        summary:
          'A banner on a document with no version for the chosen variant: "This document has no <variant> variant." with Create variant, in Drafts and in a release. In Published a reason line instead, since variants are created in Drafts or a release.',
        status: 'exploring',
        seams: ['documentPaneSlots'],
        links: {figma: 'https://www.figma.com/design/C1T4EUScc9PMf5tqNo09Qs/?node-id=225-437'},
        portedFrom: 'C7 A, Banners (variants-design-studio)',
      },
      {
        letter: 'B',
        title: 'Always live in Drafts',
        summary:
          'In Drafts no banner: a one-line hint under the header names the variant that is not created yet. Published and releases get the banner of A.',
        status: 'exploring',
        seams: ['documentPaneSlots'],
        links: {figma: 'https://www.figma.com/design/C1T4EUScc9PMf5tqNo09Qs/?node-id=225-441'},
        portedFrom: 'C7 B, Banners (variants-design-studio)',
      },
    ],
  }),
  defineRow({
    row: 'DS-C14',
    project: 'pe',
    track: 'T4 · Version inventory',
    title: 'Manage versions placement',
    surfaces: ['document-header', 'version-inventory'],
    baseline: {
      summary:
        'Manage versions in the bottom bar before Publish. The bar is always there: with no version here it keeps Manage versions and greys the actions.',
      pr: 'https://github.com/sanity-io/sanity/pull/15998',
    },
    options: [
      {
        letter: 'A',
        title: 'Header',
        summary:
          'Manage versions in the pane header, first after the presence avatars, before the "..." menu. Always there; the bottom bar has no button.',
        status: 'exploring',
        seams: ['documentPaneSlots'],
        links: {figma: 'https://www.figma.com/design/C1T4EUScc9PMf5tqNo09Qs'},
        portedFrom: 'C14 A, Manage versions placement (variants-design-studio)',
      },
    ],
  }),
  defineRow({
    row: 'DS-C4',
    project: 'pe',
    track: 'T4 · Version inventory',
    title: 'Inventory pane',
    surfaces: ['version-inventory'],
    baseline: {
      summary:
        "The version inventory as #15883 and #15998 ship it: one list of the document's versions grouped by bundle, in the inspector, opened from Manage versions.",
      pr: 'https://github.com/sanity-io/sanity/pull/15998',
    },
    options: [
      {
        letter: 'C',
        title: 'Shared C5 lens at mini width',
        summary:
          'The C5 document lens at mini width in place of the inventory: grouped by publish date, sort and filter in the command lane, a row menu with Publish, Unpublish and Delete, and Expand to the full lens.',
        status: 'lineage',
        seams: ['inventoryPanel'],
        links: {figma: 'https://www.figma.com/design/C1T4EUScc9PMf5tqNo09Qs'},
        lineage: {
          round: 'C4 re-lettered in the old design studio',
          date: '2026-10-20',
          won: "C4 A, Andrej's inventory side panel (Storybook PR #47); C4 D, the open beta list, shipped later (#15883, #15998)",
          why: "Andrej's panel took its place as the inventory to try; the lens was kept so old presets and links still resolve.",
        },
        portedFrom: 'C4 C, Inventory pane (variants-design-studio)',
      },
    ],
  }),
  defineRow({
    row: 'DS-C5',
    project: 'pe',
    track: 'T4 · Version inventory',
    title: 'Inventory table',
    surfaces: ['tool-page'],
    baseline: {
      summary:
        'No inventory table: the inventory has one lens, the document, in the inspector. Definition, dimension and visitor lenses are not built.',
    },
    options: [
      {
        letter: 'A',
        title: 'One surface, a View by switch',
        summary:
          'One table with a View by switch (Document, Definition, Dimension, Visitor) and a pin picker. The Definition lens lists grey rows for documents that miss the version; selected rows get a bulk bar (Create versions, Add to release). Open it from the Inventory table tool.',
        status: 'exploring',
        seams: [],
        links: {figma: 'https://www.figma.com/design/C1T4EUScc9PMf5tqNo09Qs'},
        portedFrom: 'C5 A, Inventory table (variants-design-studio)',
      },
      {
        letter: 'B',
        title: 'Lenses at their pins',
        summary:
          'The same table at the place each lens lives, drawn on one page: Document as a mini lens, Definition as in the variant page, Dimension as the overview, Visitor as in the preview. Open it from the Inventory table tool.',
        status: 'exploring',
        seams: [],
        links: {figma: 'https://www.figma.com/design/C1T4EUScc9PMf5tqNo09Qs'},
        portedFrom: 'C5 B, Inventory table (variants-design-studio)',
      },
    ],
  }),
  defineRow({
    row: 'DS-SL',
    project: 'pe',
    track: 'T4 · Version inventory',
    title: 'Served labels',
    surfaces: ['version-inventory'],
    baseline: {
      summary:
        "No labels: the first iteration ships without Served labels. The open version's row is marked as the current item; nothing says which row a visitor gets.",
      pr: 'https://github.com/sanity-io/sanity/pull/15998',
    },
    options: [
      {
        letter: 'A',
        title: 'Served and Served instead',
        summary:
          'The badges core builds and hides for the open beta: "Served" on the row a visitor gets for the perspective, "Served instead" when the perspective names a variant with no version of this document and another one is served, and "Editing" on the open version. The tooltip gives the reason.',
        status: 'exploring',
        seams: ['inventoryPanel'],
        links: {figma: 'https://www.figma.com/design/C1T4EUScc9PMf5tqNo09Qs'},
        portedFrom: 'Served labels A (variants-design-studio)',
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

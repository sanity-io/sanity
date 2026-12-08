// The catalog: every design question the studios have asked, in one list, with every option ever
// drawn for it. Past options come from the old Variants 2.0 design studio (old-studio.json, its
// registry at its most complete); live options come from this studio's registry (projects/*/rows.ts).
//
// Each card says where it runs:
//   live    switches in place, in this studio, on today's code (a registry option whose seams are in the build)
//   archive opens the old studio (variants-design-studio-archive) with that option set; it runs there on the
//           code it was built on, until it is ported here
//   future  drawn or specified only; nothing runs it yet
// The first card of every row is Today: what this studio's baseline (main plus the listed PRs) shows.
//
// Pure data and pure functions, no React, so tests and scripts can read it.

import {missingSeams, seamInBuild} from '../baseline'
import {
  type FigmaRowId,
  type Letter,
  type OptionDef,
  type ProjectKey,
  type RowDef,
} from '../options/define'
import {ROWS} from '../options/registry'
import {type Rollout} from '../rollout/stages'
import {type DiagramSpec} from './drawing/types'
import oldStudio from './old-studio.json'

export const ARCHIVE_URL = 'https://variants-design-studio-archive.sanity.studio/'
export const OLD_FIGMA_FILE = oldStudio.figmaFile

interface OldOption {
  id: string
  label: string
  summary: string
  oneLiner?: string
  status: 'candidate' | 'final' | 'exploration' | 'archived' | 'not-drawn'
  refs?: string
  story?: string
  diagram?: DiagramSpec
  diagramKey?: string
}

interface OldComponent {
  id: string
  tag?: string
  title: string
  cover?: string
  scope?: string
  pick?: string
  where?: string
  final?: string
  built?: boolean
  options: OldOption[]
}

const OLD = oldStudio.components as OldComponent[]

export type Runs = 'live' | 'archive' | 'future'

export interface CatalogCard {
  /** `today`, or the letter as it was in the old studio (A, B, ...) or in this studio's registry. */
  key: string
  letter: string
  title: string
  summary: string
  oneLiner: string
  /** The old studio's status words, shown as the dot: candidate, picked, exploration, archived. */
  status:
    | 'today'
    | 'candidate'
    | 'picked'
    | 'earlier'
    | 'exploration'
    | 'archived'
    | 'shipped'
    | 'lineage'
  runs: Runs
  /** Where it came from: `old` (the old studio), `new` (this studio only). */
  origin: 'today' | 'old' | 'new'
  drawing?: DiagramSpec
  drawingKey?: string
  /** The PR that builds this option, when one does. */
  pr?: string
  figma?: string
  story?: string
  /** For live cards: the registry row and letter that switch it. */
  live?: {row: RowDef; letter: Letter | 'baseline'}
  /** For archive cards: the old studio's component and option id. */
  archive?: {component: string; option: string}
  /** Seams a registry option still waits for (shown, not blocking: the archive still runs it). */
  waitsFor?: string[]
  /** Why an old option still runs in the old studio although its seam is in the build. */
  notYet?: string
  /**
   * Who gets it, and when (kit/rollout/stages.ts). A live card takes it from its registry option;
   * an old card from META's `rollout`; Today from the old option it is.
   */
  rollout?: Rollout
}

export interface CatalogRow {
  /** The old studio's component id (`c3`, `compare`), or a registry row id for rows born here. */
  id: string
  /** `C3`, `CP`: the short code on the rail. */
  tag: string
  title: string
  project: ProjectKey
  /** The Figma track the row sits on, e.g. `T2 · Document header`. The rail groups by project, then this. */
  track: string
  /** The Figma row this studio's registry gives it, when there is one. */
  figmaRow?: FigmaRowId | string
  cover?: string
  where?: string
  cards: CatalogCard[]
}

// ---- What each old component is today ---------------------------------------------------------------------------

interface Meta {
  project: ProjectKey
  /** What the baseline shows for this question. */
  today: string
  /** The PR(s) that build what the baseline shows. */
  pr?: string
  /** The old option the baseline is (its card is marked Picked and points at the Today card). */
  todayIs?: string
  /** This studio's registry row for the question, and how old letters map to its letters. */
  live?: {row: string; letters: Record<string, Letter | 'baseline'>}
  /**
   * Why the row's old options still run in the old studio once its seam is in the build: what else
   * porting them needs. A string for every option, or one per old option id.
   */
  notYet?: string | Record<string, string>
  /**
   * Rollout of the row's old options, by old option id, for options no registry option holds (an
   * option mapped to a registry letter keeps its rollout there, once). Seed only what a document says.
   */
  rollout?: Record<string, Rollout>
  /** The Figma track, when neither a registry row nor the old studio's tags give it. */
  track?: string
}

const PR = (n: number) => `https://github.com/sanity-io/sanity/pull/${n}`

/**
 * The Variants open beta picks: the option each row of the old studio's "Open beta · T1 to T6"
 * group ships as, built by the PR named on the row. Their target is Open beta. No current stage:
 * the open beta is not live while its PRs are open. No date: the documents disagree (8 Dec in the GA
 * roadmap, 10 Dec in the access decision), so none is set until one is confirmed.
 */
const FOR_OPEN_BETA: Rollout = {target: {stage: 'open-beta'}, history: []}

/** Keyed by the old component id. */
export const META: Record<string, Meta> = {
  c1: {
    project: 'pe',
    rollout: {b: FOR_OPEN_BETA},
    today:
      'The navbar menu rows and chips as #15831 and #15832 ship them: a variant chip beside the perspective chip, menus with sections.',
    pr: PR(15831),
    todayIs: 'b',
    live: {row: 'DS-C1', letters: {a: 'A', b: 'baseline', d: 'D', e: 'E'}},
    notYet: {
      c: "the shipped Perspective Filter bar it compares with was removed from core by #15831, so today's code has nothing to draw.",
    },
  },
  c2: {
    project: 'pe',
    today:
      'The document pills as #15833 ships them: a Variants pill and a Releases pill beside Published and Draft, each with a sectioned menu.',
    pr: PR(15833),
    notYet: {
      a: "the pills read and write the old navbar's own perspective model (c1/state, the chosen address it writes), which this studio replaced with core's perspective, and open the old inventory (c4, c5). The pills slot is ready.",
      b: "the pills read and write the old navbar's own perspective model (c1/state, the chosen address it writes), which this studio replaced with core's perspective, and open the old inventory (c4, c5). The pills slot is ready.",
      c: 'the local perspective header also needs compact header and inspector tab slots, which this seam leaves out.',
    },
  },
  c3: {
    project: 'pe',
    rollout: {g: FOR_OPEN_BETA},
    today:
      "Core's status dots on each row, with the hover flyout #15884 adds: one line per version, nothing clickable.",
    pr: PR(15884),
    todayIs: 'g',
    live: {
      row: 'DS-C3',
      letters: {a: 'A', b: 'B', c: 'C', d: 'D', e: 'E', f: 'F', g: 'baseline', h: 'H'},
    },
  },
  c4: {
    project: 'pe',
    rollout: {d: FOR_OPEN_BETA},
    today:
      'The version inventory as #15883 and #15998 ship it: one list grouped by bundle in the inspector, Manage versions in the bottom bar, selection with Clear and Delete.',
    pr: PR(15883),
    todayIs: 'd',
    live: {row: 'DS-C4', letters: {c: 'C', d: 'baseline'}},
    notYet: {
      a: "Andrej's panel is built on core's internals (the old inventory model, its row component, the date picker), not public components: a port is a rewrite, not a copy.",
      b: "it is A's panel opened from a button under the pane header: it needs A's port.",
      e: "the Create version mode is built into A's panel and its model, on core's internals. It moves with A.",
    },
  },
  c5: {
    project: 'pe',
    today:
      'The inventory has one lens, the document. Definition, dimension and resolution lenses are not built.',
    live: {row: 'DS-C5', letters: {a: 'A', b: 'B'}},
  },
  c6: {
    project: 'pe',
    track: 'T4 · Variants tool',
    today:
      'The Variants tool as main ships it: a list of definitions, and the definition page from #16937.',
    pr: PR(16937),
  },
  c7: {
    project: 'pe',
    rollout: {d: FOR_OPEN_BETA},
    today:
      'The banners #15955 and #15964 ship: the variant banner and the banner layout picked for open beta.',
    pr: PR(15955),
    todayIs: 'd',
    live: {row: 'DS-C7', letters: {a: 'A', b: 'B', d: 'baseline'}},
  },
  c8: {
    project: 're',
    today:
      'The Releases tool as main ships it: a release lists its documents; variant versions have no column of their own.',
  },
  c9: {
    project: 'pe',
    rollout: {a: FOR_OPEN_BETA},
    today: 'Field-level marks as #15909 ships them.',
    pr: PR(15909),
    todayIs: 'a',
    live: {row: 'DS-C9', letters: {a: 'baseline', b: 'B', c: 'C'}},
  },
  c10: {
    project: 'pe',
    today: 'The navbar and list "+" open a blank document of the type in the current perspective.',
    todayIs: 'a',
    live: {row: 'CV-T3.8', letters: {a: 'baseline', b: 'A'}},
  },
  c11: {
    project: 'pe',
    today:
      'The definition page header from #16937: targeting read as sentences, the priority under them.',
    pr: PR(16937),
    todayIs: 'b',
    live: {row: 'CV-T4.3', letters: {a: 'A', b: 'B'}},
  },
  c12: {
    project: 'pe',
    today: 'Version menus in the order the data gives them.',
    todayIs: 'a',
    live: {row: 'CV-T2.3', letters: {a: 'baseline', b: 'A'}},
  },
  c13: {
    project: 'pe',
    today: 'No extra way in: a variant is made from the version inventory only.',
    todayIs: 'a',
    live: {row: 'DS-C13', letters: {a: 'baseline', b: 'A'}},
  },
  c14: {
    project: 'pe',
    today:
      'Manage versions in the bottom bar before Publish, as #15998 ships it: the bar is always there, with the actions greyed when there is no version here.',
    pr: PR(15998),
    todayIs: 'd',
    live: {row: 'DS-C14', letters: {a: 'A', d: 'baseline'}},
    notYet: {
      b: "it changes when core's bottom bar hides, which #15998 decides; the seam has no slot for it.",
      c: "it changes when core's bottom bar hides, which #15998 decides; the seam has no slot for it.",
    },
  },
  c15: {
    project: 'lo',
    today: '"Default" in the pill, the menus and the inventory.',
    todayIs: 'c',
    live: {row: 'CV-T2.1', letters: {a: 'A', b: 'B', c: 'C', d: 'D'}},
  },
  createVariantForm: {
    project: 'pe',
    track: 'T4 · Version inventory',
    rollout: {b: FOR_OPEN_BETA},
    today:
      'The inset card #15995 ships: "New variant of [document]", three full-width selects (Variant, Add to, Start from), the variant starting empty.',
    pr: PR(15995),
    todayIs: 'b',
    notYet: {
      a: 'this is the form #15995 replaced. Its code is no longer in the build, so it runs only on the code it was built on.',
    },
  },
  servedLabels: {
    project: 'pe',
    today: 'No Served labels in the inventory.',
    todayIs: 'b',
    live: {row: 'DS-SL', letters: {a: 'A', b: 'baseline'}},
  },
  markSelected: {
    project: 'pe',
    today: 'The version mark on a selected list row as #15884 ships it.',
    pr: PR(15884),
    todayIs: 'a',
    live: {row: 'DS-MS', letters: {a: 'baseline', b: 'B', c: 'C', d: 'D'}},
  },
  inspectorSwitcher: {
    project: 'pe',
    track: 'T2 · Document header',
    today: "Core's inspector menu in the document pane's context menu.",
    notYet:
      'it lives in the compact header (C2 C): it needs compact header and inspector tab slots, which this seam leaves out.',
  },
  localization: {
    project: 'lo',
    today: 'No localization plugin installed: locales are variant definitions only.',
    todayIs: 'a',
    notYet: {
      b: 'it needs @sanity/document-internationalization and its per-language documents, not a seam.',
      c: 'it needs sanity-plugin-internationalized-array, @sanity/language-filter and the field-level book type. The locale pill drew through the navbar actions, not the perspective seam.',
      d: 'it needs both localization plugins and both book types, as B and C do.',
    },
  },
  paneAddress: {
    project: 'sn',
    today: "The pane header's chips, as main ships them.",
    todayIs: 'a',
    notYet: `the Documents count and local row read the old navbar's own perspective model (c1/state, the chosen address it writes), which this studio replaced with core's perspective and open the old inventory (c4); Compare reads the old compare route.`,
  },
  compare: {
    project: 'cl',
    today: 'Compare versions as #16178 ships it.',
    pr: PR(16178),
    notYet:
      "about 6,000 lines built on the old studio's own compare route and address model (compare/, pane/PaneAddress), not on #16178's comparison. A port is a rebuild on #16178.",
  },
  reviewPanel: {
    project: 'cl',
    today: "Core's Review changes panel.",
    todayIs: 'a',
    notYet:
      'it replaces the changes inspector through document.inspectors (public, no seam needed) but reads the old compare address and review base (compare/). It moves with Compare.',
  },
  listMark: {
    project: 'cl',
    today: "The list row's icon, with #15884's dots.",
    pr: PR(15884),
    todayIs: 'a',
    live: {row: 'DS-LM', letters: {a: 'baseline', b: 'B', c: 'C'}},
  },
  listFlyout: {
    project: 'cl',
    today: "#15884's dots flyout on each list row.",
    pr: PR(15884),
    todayIs: 'a',
    live: {row: 'DS-LF', letters: {a: 'baseline', b: 'B', c: 'C'}},
  },
  reviewPass: {
    project: 'cl',
    today: 'No review pass in the list.',
    todayIs: 'a',
    live: {row: 'DS-RP', letters: {a: 'baseline', b: 'B', c: 'C'}},
  },
  fieldMarks: {
    project: 'cl',
    today: 'Field marks as #15909 ships them.',
    pr: PR(15909),
    todayIs: 'a',

    live: {row: 'DS-FM', letters: {a: 'baseline', b: 'B', c: 'C'}},
  },
  paneControl: {
    project: 'sn',
    today: 'No perspective control in the pane.',
    todayIs: 'a',
    notYet:
      'its picker is the old navbar picker (c1/Picker) over the composed compare model; it moves with the perspectiveMenu rows (C1).',
  },
  localMatch: {
    project: 'sn',
    today: 'A pane follows the global perspective.',
    notYet:
      'it draws in the local perspective header (C2 C): it needs compact header and inspector tab slots, which this seam leaves out.',
  },
  reviewSet: {
    project: 'cl',
    today: 'No review sets in the list.',
    todayIs: 'a',
    live: {row: 'DS-RS', letters: {a: 'baseline', b: 'B', c: 'C'}},
  },
  navLayout: {
    project: 'sn',
    today: 'The navbar as #15831 ships it.',
    pr: PR(15831),
    todayIs: 'a',
    live: {row: 'DS-NV', letters: {a: 'baseline', b: 'B', c: 'C'}},
  },
  rowWidth: {
    project: 'sn',
    today:
      'No address row: it went with the C1 navbar (#15831, #15832). With C1 A on, the row runs edge to edge.',
    pr: PR(15831),
    todayIs: 'a',
    live: {row: 'DS-RW', letters: {a: 'baseline', b: 'B', c: 'C'}},
  },
  docTabs: {
    project: 'sn',
    today: 'One document per pane, no tabs.',
    todayIs: 'a',
    live: {row: 'DS-DT', letters: {a: 'baseline', b: 'B', c: 'C'}},
  },
}

/**
 * The seam in baseline.json each old row's options wait for to run live here: the core hook the old
 * studio reached by importing core's source or by a PROPOSED change on its own branch.
 */
export const SEAM_OF: Record<string, string> = {
  c1: 'perspectiveMenu',
  c2: 'documentPaneSlots',
  c3: 'documentListItem',
  c4: 'inventoryPanel',
  c6: 'variantDetailHeader',
  c7: 'documentPaneSlots',
  c14: 'documentPaneSlots',
  servedLabels: 'inventoryPanel',
  markSelected: 'documentListItem',
  inspectorSwitcher: 'documentPaneSlots',
  localization: 'perspectiveMenu',
  paneAddress: 'documentPaneSlots',
  compare: 'documentPaneSlots',
  reviewPanel: 'documentPaneSlots',
  listMark: 'documentListItem',
  listFlyout: 'documentListItem',
  reviewPass: 'documentListItem',
  reviewSet: 'documentListItem',
  paneControl: 'documentPaneSlots',
  localMatch: 'documentPaneSlots',
  navLayout: 'perspectiveMenu',
  rowWidth: 'perspectiveMenu',
}

// The old studio grouped rows by release ("Open beta · T1 to T6", "GA candidates"). Release is now
// the rollout stage of each option, so the rail groups by project and Figma track instead. The old
// groups still give a track where nothing else does: their T tags, and Compare and review (E9).
const OLD_GROUPS = oldStudio.groups as {
  label: string
  ids: string[]
  tags?: Record<string, string>
}[]
const OLD_TAG = new Map<string, string>()
const OLD_GROUP = new Map<string, string>()
for (const group of OLD_GROUPS)
  for (const id of group.ids) {
    OLD_GROUP.set(id, group.label)
    if (group.tags?.[id]) OLD_TAG.set(id, group.tags[id])
  }

export const NO_TRACK = 'No track yet'

/** A row's Figma track: its registry row's, else its old T tag's, else META's, else E9, else none. */
function trackOf(component: OldComponent, meta: Meta, live: RowDef | undefined): string {
  if (live) return live.track
  const tag = OLD_TAG.get(component.id)
  if (tag && /^T\d+$/.test(tag)) {
    const named = ROWS.find((r) => r.project === meta.project && r.track.startsWith(`${tag} ·`))
    if (named) return named.track
  }
  if (meta.track) return meta.track
  if (OLD_GROUP.get(component.id)?.startsWith('Compare and review'))
    return 'E9 · Compare and review'
  return NO_TRACK
}

/** Tracks in rail order: by their T or E number, then by name; no track last. */
export function compareTracks(a: string, b: string): number {
  if (a === b) return 0
  if (a === NO_TRACK) return 1
  if (b === NO_TRACK) return -1
  const key = (t: string) => /^([A-Z])(\d+)/.exec(t)
  const ka = key(a)
  const kb = key(b)
  if (ka && kb && ka[1] !== kb[1])
    return ka[1] === 'T' ? -1 : kb[1] === 'T' ? 1 : ka[1] < kb[1] ? -1 : 1
  if (ka && kb) return Number(ka[2]) - Number(kb[2]) || a.localeCompare(b)
  if (ka) return -1
  if (kb) return 1
  return a.localeCompare(b)
}

const STATUS: Record<OldOption['status'], CatalogCard['status']> = {
  'candidate': 'candidate',
  'final': 'picked',
  'exploration': 'exploration',
  'archived': 'archived',
  'not-drawn': 'exploration',
}

const firstSentence = (text: string) => {
  const m = /^(.+?[.!?])(\s|$)/.exec(text)
  return m ? m[1] : text
}

const registryRow = (id: string) => ROWS.find((row) => row.row === id)

function liveCard(
  row: RowDef,
  letter: Letter | 'baseline',
): Pick<CatalogCard, 'runs' | 'live' | 'waitsFor' | 'rollout'> {
  if (letter === 'baseline') return {runs: 'live', live: {row, letter}}
  const option = row.options.find((o) => o.letter === letter)
  const waiting = option ? missingSeams(option).map((s) => s.id) : []
  const rollout = option?.rollout ? {rollout: option.rollout} : {}
  return waiting.length
    ? {runs: 'archive', waitsFor: waiting, ...rollout}
    : {runs: 'live', live: {row, letter}, ...rollout}
}

/** An old option no studio runs: not drawn, or its component was a spec only (never built in the studio). */
function oldRuns(component: OldComponent, option: OldOption): Runs {
  if (option.label === 'Not drawn' || option.status === 'not-drawn') return 'future'
  if (!component.built) return 'future'
  return 'archive'
}

function figmaOf(option: OldOption): string | undefined {
  const node = /(\d+[:-]\d+)/.exec(option.refs ?? '')?.[1]
  return node ? `${OLD_FIGMA_FILE}?node-id=${node.replace(':', '-')}` : undefined
}

function buildRow(component: OldComponent): CatalogRow {
  const meta = META[component.id] ?? {project: 'pe' as ProjectKey, today: 'As main ships it.'}
  const live = meta.live ? registryRow(meta.live.row) : undefined
  const cards: CatalogCard[] = [
    {
      key: 'today',
      letter: 'Today',
      title: 'Today',
      summary: meta.today,
      oneLiner: meta.today,
      status: 'today',
      origin: 'today',
      runs: 'live',
      pr: meta.pr,
      ...(live ? {live: {row: live, letter: 'baseline' as const}} : {}),
      ...(meta.todayIs && meta.rollout?.[meta.todayIs]
        ? {rollout: meta.rollout[meta.todayIs]}
        : {}),
    },
  ]
  // Today is drawn as the past option it is, when we know which one; otherwise as a plain frame.
  const todayOption = component.options.find((o) => o.id === meta.todayIs)
  if (todayOption) {
    cards[0].drawing = todayOption.diagram
    cards[0].drawingKey = todayOption.diagramKey
  } else cards[0].drawing = {shapes: []}
  for (const option of component.options) {
    const mapped = meta.live?.letters[option.id]
    const base: CatalogCard = {
      key: option.id,
      letter: option.id.toUpperCase(),
      title: option.label === 'Not drawn' ? 'Not drawn yet' : option.label,
      summary: option.summary,
      oneLiner: option.oneLiner ?? firstSentence(option.summary),
      // The old studio's pick is still the pick only when it is what ships today; otherwise it was an earlier pick.
      status:
        meta.todayIs === option.id
          ? 'picked'
          : option.status === 'final'
            ? 'earlier'
            : STATUS[option.status],
      origin: 'old',
      drawing: option.diagram,
      drawingKey: option.diagramKey,
      figma: figmaOf(option),
      story: option.story ? `${oldStudio.storybookBase}/?path=/story/${option.story}` : undefined,
      pr: meta.todayIs === option.id ? meta.pr : undefined,
      runs: oldRuns(component, option),
      archive: {component: component.id, option: option.id},
      ...(SEAM_OF[component.id] ? {waitsFor: [SEAM_OF[component.id]]} : {}),
      ...(meta.rollout?.[option.id] ? {rollout: meta.rollout[option.id]} : {}),
    }
    // The row needs no seam, or its seam is in, but the option is not ported: say what else it needs.
    const notYet = typeof meta.notYet === 'string' ? meta.notYet : meta.notYet?.[option.id]
    const seam = SEAM_OF[component.id]
    if (notYet && (!seam || seamInBuild(seam))) {
      base.waitsFor = undefined
      base.notYet = notYet
    }
    if (live && mapped && mapped !== 'baseline') Object.assign(base, liveCard(live, mapped))
    else if (live && mapped === 'baseline')
      Object.assign(base, {runs: 'live', live: {row: live, letter: 'baseline'}})
    cards.push(base)
  }
  // Options born in this studio for the same question: after the past ones.
  if (live && meta.live) {
    const mappedLetters = new Set(Object.values(meta.live.letters))
    for (const option of live.options.filter((o) => !mappedLetters.has(o.letter)))
      cards.push(newCard(live, option))
  }
  return {
    id: component.id,
    tag: component.tag ?? component.id.toUpperCase(),
    title: component.title.replace(/^C\d+\s+/, ''),
    project: meta.project,
    track: trackOf(component, meta, live),
    figmaRow: meta.live?.row,
    cover: component.cover,
    where: component.where,
    cards,
  }
}

function newCard(row: RowDef, option: OptionDef): CatalogCard {
  return {
    key: option.letter,
    letter: option.letter,
    title: option.title,
    summary: option.summary,
    oneLiner: firstSentence(option.summary),
    status: option.status === 'exploring' ? 'candidate' : option.status,
    origin: 'new',
    figma: option.links.figma,
    pr: option.links.pr,
    ...(option.rollout ? {rollout: option.rollout} : {}),
    ...liveCard(row, option.letter),
  }
}

/** Registry rows no old component answers: their own catalog row, under their Figma track. */
function registryOnlyRow(row: RowDef): CatalogRow {
  return {
    id: row.row,
    tag: row.row,
    title: row.title,
    project: row.project,
    track: row.track,
    figmaRow: row.row,
    cards: [
      {
        key: 'today',
        letter: 'Today',
        title: 'Today',
        summary: row.baseline.summary,
        oneLiner: firstSentence(row.baseline.summary),
        status: 'today',
        origin: 'today',
        runs: 'live',
        pr: row.baseline.pr,
        live: {row, letter: 'baseline'},
      },
      ...row.options.map((o) => newCard(row, o)),
    ],
  }
}

export function buildCatalog(): CatalogRow[] {
  const rows = OLD.map(buildRow)
  const linked = new Set(Object.values(META).flatMap((m) => (m.live ? [m.live.row] : [])))
  for (const row of ROWS) if (!linked.has(row.row)) rows.push(registryOnlyRow(row))
  return rows
}

export const CATALOG: CatalogRow[] = buildCatalog()

/** The old studio's address with one option set, on top of its default setup (Open beta, locked). */
export function archiveLink(component: string, option: string): string {
  const parts = oldStudio.archiveDefaultDesign
    .split(',')
    .filter((part) => part.split('.')[0] !== component)
  parts.push(`${component}.${option}`)
  const params = new URLSearchParams({preset: 'open-beta-locked', design: parts.join(',')})
  return `${ARCHIVE_URL}?${params.toString().replaceAll('%2C', ',')}`
}

/** Counts for the report and the health page. */
export function catalogCounts(rows: CatalogRow[] = CATALOG) {
  const cards = rows.flatMap((r) => r.cards.filter((c) => c.key !== 'today'))
  return {
    rows: rows.length,
    options: cards.length,
    live: cards.filter((c) => c.runs === 'live').length,
    archive: cards.filter((c) => c.runs === 'archive').length,
    future: cards.filter((c) => c.runs === 'future').length,
  }
}

// The Figma tracks rows sit on. Figma is the source of truth: each track is a page of an initiative's
// file, and its name here is that page's name, copied as is. A row names a track by its id; a row
// whose track Figma does not show yet has none, and the rail puts it under "No track yet".
//
// To change a name or add a track: change the page in Figma first, then copy its name and node id
// here. scripts/check.mts fails on a row whose track is not in this list.
//
// Copied on 8 Dec 2026 from the Content Variants file and the Change Legibility file. The Shell and
// Navigation file (rjsUBKHF3mag9n2O7zoEWf) was not readable then, so it has no tracks here yet.

export const FIGMA_FILES = {
  cv: {key: 'TbGkX3XZhsocoSNA4SYQR2', title: 'Content Variants'},
  cl: {key: 'LTojUjhgZOyF1nuxO8yV8V', title: 'Change Legibility'},
} as const

export type FigmaFile = keyof typeof FIGMA_FILES

export interface Track {
  file: FigmaFile
  /** The track's page in the file. */
  page: string
  /** The page's name in Figma, as is. */
  name: string
}

export const TRACKS = {
  'CV-T1': {file: 'cv', page: '3005:9', name: 'T1 · Where am I looking? (perspective)'},
  'CV-T2': {file: 'cv', page: '3005:11', name: 'T2 · Which version is this? (document)'},
  'CV-T3': {
    file: 'cv',
    page: '3005:13',
    name: 'T3 · What exists across documents? (list and inventory)',
  },
  'CV-T4': {file: 'cv', page: '3005:15', name: 'T4 · Define audiences (Variants tool)'},
  'CV-T5': {
    file: 'cv',
    page: '3005:17',
    name: 'T5 · What is different? (compare and field level)',
  },
  'CV-T6': {file: 'cv', page: '3005:19', name: 'T6 · Ship it (seam · owned by Content Releases)'},
  'CV-T7': {file: 'cv', page: '3005:20', name: 'T7 · Beyond the Studio UI'},
  'CL-T1': {file: 'cl', page: '2040:14', name: 'T1 · Inline changes'},
  'CL-T2': {file: 'cl', page: '2040:17', name: 'T2 · Review changes'},
  'CL-T3': {file: 'cl', page: '2040:20', name: 'T3 · Compare'},
  'CL-T4': {file: 'cl', page: '2040:23', name: 'T4 · History'},
  'CL-T5': {file: 'cl', page: '2040:26', name: 'T5 · Release vs published'},
  'CL-T6': {file: 'cl', page: '2040:29', name: 'T6 · Across the studio'},
  'CL-T7': {file: 'cl', page: '2040:32', name: 'T7 · Who changed it'},
} as const satisfies Record<string, Track>

export type TrackId = keyof typeof TRACKS

export const isTrackId = (value: unknown): value is TrackId =>
  typeof value === 'string' && Object.hasOwn(TRACKS, value)

/** The track's page in Figma. */
export function trackLink(id: TrackId): string {
  const track: Track = TRACKS[id]
  return `https://www.figma.com/design/${FIGMA_FILES[track.file].key}/?node-id=${track.page.replace(':', '-')}`
}

/** What the rail shows: the Figma page name, or "No track yet". */
export const trackName = (id: TrackId | undefined): string => (id ? TRACKS[id].name : NO_TRACK)

export const NO_TRACK = 'No track yet'

/** Rail order: the order of this list, no track last. */
export function compareTracks(a: TrackId | undefined, b: TrackId | undefined): number {
  const order = Object.keys(TRACKS)
  const index = (t: TrackId | undefined) => (t ? order.indexOf(t) : order.length)
  return index(a) - index(b)
}

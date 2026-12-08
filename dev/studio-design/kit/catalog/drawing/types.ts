// The schema of a design-options registry. A project writes one registry (components with options, groups,
// scenario switches) and a presets list; the window, picker, store and diagram renderer are generic.

export type OptionStatus = 'candidate' | 'final' | 'exploration' | 'not-drawn' | 'archived'

/**
 * A shape on the 200 x 100 diagram grid. `box` is a rounded rectangle, `pill` a fully rounded one, `dot` a circle
 * (centre x, y; radius w). `diamond` is the variant mark (centre x, y; half-diagonal w). `line` runs from (x, y) to
 * (x + w, y + h).
 */
export interface DiagramShape {
  kind: 'box' | 'pill' | 'dot' | 'diamond' | 'line'
  x: number
  y: number
  w?: number
  h?: number
  /** A stronger fill, for a part that is solid rather than a tint. */
  solid?: boolean
}

export interface DiagramSpec {
  /** `inspector` narrows the document pane to make room for a right-hand panel. */
  frame?: 'default' | 'inspector'
  /** Draw a dashed outline instead of highlighted shapes: the option is not drawn yet. */
  dashed?: boolean
  /** The part that changes, highlighted on the wire frame. */
  shapes?: DiagramShape[]
}

/** One drawing primitive of a spec diagram (see options/diagrams.json for the vocabulary). */
export interface DiagramPrim {
  p: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any
}

/** An entry of the shared diagram spec: either a list of primitives or the generic 200 x 100 frame form. */
export interface DiagramEntry {
  name: string
  status: {text: string; class: 'win' | 'even' | 'open'}
  caption: string
  size: [number, number]
  prims?: DiagramPrim[]
  generic?: DiagramSpec
}

export interface DiagramFile {
  diagrams: Record<string, DiagramEntry>
}

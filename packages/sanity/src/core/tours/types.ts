import {type SanityClient} from '@sanity/client'

/**
 * What a tour can know about the studio when it decides whether it applies.
 *
 * @internal
 */
export interface StudioTourContext {
  /** Whether the workspace has `beta.variants.enabled`. */
  variantsEnabled: boolean
}

/**
 * One step of a tour. It points at an element marked with `data-tour-anchor="<anchor>"`.
 * The text fields are keys in the `studio` locale namespace, not literal text.
 *
 * @internal
 */
export interface StudioTourStep {
  /** The value of the `data-tour-anchor` attribute this step points at. */
  anchor: string
  /** i18n key of the step title. */
  title: string
  /** i18n key of the step body. */
  body: string
  /** i18n key of one line that says where this used to be. Shown as "Before: …". */
  previously?: string
}

/**
 * What a guide step's check can look at: the URL and what is on screen. These checks run every
 * second, so they never query the dataset: `confirmWhen` does that.
 *
 * @internal
 */
export interface StudioGuideCheckContext {
  location: Pick<Location, 'pathname' | 'search'>
  document: Document
}

/**
 * Something on screen a "Show me" beat points at: an element marked with `data-tour-anchor`, or,
 * for controls that already carry a stable test id or id, a CSS selector.
 *
 * @internal
 */
export type StudioGuideTarget = {anchor: string} | {selector: string}

/**
 * A labelled part of a surface, shown while a surface beat introduces it.
 *
 * @internal
 */
export interface StudioGuideCallout {
  target: StudioGuideTarget
  /** i18n key of the label. */
  label: string
}

/**
 * One beat of "Show me": Studio dims and one thing is lit, with a card that says what to do.
 *
 * - An `action` beat lights a control. Only the lit control takes clicks. Clicking it moves on,
 *   unless the beat has `doneWhen`: then it moves on when that is true, for a field that needs a
 *   value first.
 * - A `surface` beat lights a whole area with labelled parts, to introduce it. Next moves on.
 *
 * While none of a beat's targets is on screen, Studio is not dimmed and the card says what to
 * open, so the person can get there.
 *
 * @internal
 */
export interface StudioGuideBeat {
  kind: 'action' | 'surface'
  /** What to light, in order of preference. The first one on screen is lit. */
  targets: StudioGuideTarget[]
  /** i18n key of the instruction. */
  text: string
  /** Labelled parts, for a surface beat. */
  callouts?: StudioGuideCallout[]
  /** For an action beat: moves on when this is true, not on the click. */
  doneWhen?: (ctx: StudioGuideCheckContext) => boolean
}

/**
 * What a step's dataset check gets: the URL and the screen, a client for the workspace's dataset,
 * and when the step started (an ISO time), for steps with a `startedWhen`.
 *
 * @internal
 */
export interface StudioGuideConfirmContext extends StudioGuideCheckContext {
  client: Pick<SanityClient, 'fetch'>
  startedAt?: string
}

/**
 * One step of a guide. It is a task the person does in Studio, ticked off when `doneWhen` is true.
 *
 * @internal
 */
export interface StudioGuideStep {
  /** Stable id. It is stored in the guide's progress, so never change it once shipped. */
  id: string
  /**
   * The `data-tour-anchor` values of the elements this step is about, in order of preference. The
   * first one on screen gets a highlight ring. A step without an anchor gets no ring.
   */
  anchors?: string[]
  /** i18n key of the step title. */
  title: string
  /** i18n key of the step body. */
  body: string
  /** i18n key of a short hint that says where in Studio to look. Shown as "Where: …". */
  where?: string
  /** An optional step is marked as optional and does not count towards completing the guide. */
  optional?: boolean
  /**
   * A pure check that the step is done, from the URL or what is on screen. Polled about once a
   * second while the guide panel is open. When left out, the person ticks the step by hand.
   */
  doneWhen?: (ctx: StudioGuideCheckContext) => boolean
  /**
   * A pure check that the step has started. When set, `doneWhen` only counts once this has been
   * true at some poll: for example, a create dialog was opened before a new page showed. The guide
   * remembers that a step started.
   */
  startedWhen?: (ctx: StudioGuideCheckContext) => boolean
  /**
   * The picture at the top of the step, an id from the guide pictures. Shown in the panel and on
   * the "Show me" cards.
   */
  picture?: string
  /** "Show me": the beats that walk the person through the step, in order. */
  showMe?: StudioGuideBeat[]
  /**
   * A dataset check for a step the screen alone cannot prove: it runs only while `doneWhen` is
   * true, a few seconds apart, and the step ticks when it resolves true. For example, that the
   * definition on screen was created after the step started, not opened from before.
   */
  confirmWhen?: (ctx: StudioGuideConfirmContext) => Promise<boolean>
}

interface StudioTourBase {
  /**
   * Stable id. It names the seen-state key (and, for a guide, the progress key) in localStorage,
   * so never change it once shipped.
   */
  id: string
  /** i18n key of the tour title, shown in the Tours menu. */
  title: string
  /** i18n key of a one-sentence description of the tour. */
  description: string
  /** Whether the tour applies to this studio. When left out, the tour is always available. */
  isAvailable?: (ctx: StudioTourContext) => boolean
}

/**
 * A short tour that shows a change in Studio once, then goes away. The navbar Tours menu lists
 * every available tour, so anyone can replay it.
 *
 * @internal
 */
export interface StudioChangeTour extends StudioTourBase {
  kind?: 'tour'
  steps: StudioTourStep[]
}

/**
 * A checklist of tasks that runs in a docked panel while the person keeps working in Studio. Steps
 * tick off in any order as their checks pass. A guide never starts on its own: it is started from
 * the Tours menu.
 *
 * @internal
 */
export interface StudioGuide extends StudioTourBase {
  kind: 'guide'
  steps: StudioGuideStep[]
}

/**
 * A tour of a change, or a guide.
 *
 * @internal
 */
export type StudioTour = StudioChangeTour | StudioGuide

/** @internal */
export function isStudioGuide(tour: StudioTour): tour is StudioGuide {
  return tour.kind === 'guide'
}

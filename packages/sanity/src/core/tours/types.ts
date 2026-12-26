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
 * A short tour that shows a change in Studio once, then goes away. The navbar Tours menu lists
 * every available tour, so anyone can replay it.
 *
 * @internal
 */
export interface StudioTour {
  /** Stable id. It names the seen-state key in localStorage, so never change it once shipped. */
  id: string
  /** i18n key of the tour title, shown in the Tours menu. */
  title: string
  /** i18n key of a one-sentence description of the tour. */
  description: string
  /** Whether the tour applies to this studio. When left out, the tour is always available. */
  isAvailable?: (ctx: StudioTourContext) => boolean
  steps: StudioTourStep[]
}

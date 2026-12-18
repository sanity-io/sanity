import {type DocumentBannerState} from './documentBannerState'

export type DocumentBannerId =
  | 'archived-release'
  | 'deleted-document'
  | 'choose-new-document-destination'
  | 'paused-scheduled-draft'
  | 'scheduled-release'
  | 'variant-definition-not-found'
  | 'document-not-in-variant'
  | 'document-not-in-release'
  | 'obsolete-draft'
  | 'scheduled-draft-override'
  | 'insufficient-permission'
  | 'revision-not-found'
  | 'reference-changed'
  | 'deprecated-document-type'
  | 'canvas-linked'
  | 'archived-selected-release'
  | 'unpublished-document'
  | 'see-draft'
  | 'open-release-to-edit'

export type DocumentBannerCondition = (state: DocumentBannerState) => boolean

/** A condition that also tells TypeScript which optional field of the state it found. */
export type DocumentBannerGuard<S extends DocumentBannerState> = (
  state: DocumentBannerState,
) => state is S

export interface DocumentBannerDefinition {
  id: DocumentBannerId
  /** The banner renders when every condition holds and no banner above it in the registry does. */
  conditions: readonly DocumentBannerCondition[]
  /**
   * Only called when every condition holds. Declared as a method, so a definition built by
   * `defineDocumentBanner` with a guard can take the narrowed state.
   */
  render(state: DocumentBannerState): React.JSX.Element
}

/**
 * Declares a banner and when it renders. A banner that renders data from an optional field of the
 * state puts the guard that checks that field first, and `render` receives the narrowed state.
 */
export function defineDocumentBanner<S extends DocumentBannerState>(definition: {
  id: DocumentBannerId
  conditions: readonly [DocumentBannerGuard<S>, ...DocumentBannerCondition[]]
  render: (state: S) => React.JSX.Element
}): DocumentBannerDefinition
export function defineDocumentBanner(definition: {
  id: DocumentBannerId
  conditions: readonly DocumentBannerCondition[]
  render: (state: DocumentBannerState) => React.JSX.Element
}): DocumentBannerDefinition
export function defineDocumentBanner(definition: DocumentBannerDefinition) {
  return definition
}

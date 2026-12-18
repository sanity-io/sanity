import {type BannerProps} from './Banner'

/** @internal */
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

/**
 * What a document pane banner shows: the props `Banner` renders. A banner hook returns it when its
 * banner applies. The banner's id is the key the hook is registered under in
 * `DocumentBannerProvider`, so no two banners can share one.
 *
 * A banner hook runs on every render of the pane, whether or not its banner wins. It reads only
 * what deciding needs. State, effects and requests that only matter while the banner is on screen
 * go in a component in `content` or `action`, which mounts only then.
 *
 * @internal
 */
export interface DocumentBannerDescription extends BannerProps {
  /** The `data-testid` of the banner's card. */
  testId?: string
  /**
   * Set by the banners that offer Add to release: while one shows, it has the view's one filled
   * button, and the document inventory's Create variant steps down to a secondary button.
   */
  addsToRelease?: boolean
}

/**
 * The banner the document pane shows, with the id that tells the rest of the pane which banner it
 * is (see `useDocumentBanner`).
 *
 * @internal
 */
export interface ShownDocumentBanner extends DocumentBannerDescription {
  id: DocumentBannerId
}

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
 * A document pane banner: the props `Banner` renders, and the id that tells the rest of the pane
 * which banner is on screen (see `useDocumentBanner`).
 *
 * A banner hook runs on every render of the pane, whether or not its banner wins. It reads only
 * what deciding needs. State, effects and requests that only matter while the banner is on screen
 * go in a component in `content` or `action`, which mounts only then.
 *
 * @internal
 */
export interface DocumentBannerDescription extends BannerProps {
  id: DocumentBannerId
  /** The `data-testid` of the banner's card. */
  testId?: string
  /**
   * Set by the banners that offer Add to release: while one shows, it has the view's one filled
   * button, and the document inventory's Create variant steps down to a secondary button.
   */
  addsToRelease?: boolean
}

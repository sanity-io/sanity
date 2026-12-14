import {type NavigateDiffView} from '../hooks/useDiffViewRouter'

/**
 * The diff view of the document being rendered, as the `sanity/diff-view` plugin's document
 * layout provides it. Both functions keep their identity across renders.
 *
 * @internal
 */
export interface DiffViewContextValue {
  /**
   * Opens the diff view with the given documents.
   */
  navigateDiffView: NavigateDiffView
  /**
   * Opens "Compare versions" for the displayed document. `undefined` when there is nothing to
   * compare it with.
   */
  compareVersions: (() => void) | undefined
}

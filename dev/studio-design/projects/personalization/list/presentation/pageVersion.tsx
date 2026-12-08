// The old studio labelled rows with the version a Presentation audience gets. This studio has no
// Presentation audience, so the row never takes that branch.
import {type AudienceVersion} from '../data/versions'

export function usePresentationAudience(
  _tool: string,
): {variantId: string | null; title: string; perspective: string} | null {
  return null
}

export function pageVersion(
  _versions: readonly AudienceVersion[],
  _variantId: string | null,
  _title: string,
  _perspective: string,
): null {
  return null
}

export function PageVersionLabel(_props: {version: null}) {
  return null
}

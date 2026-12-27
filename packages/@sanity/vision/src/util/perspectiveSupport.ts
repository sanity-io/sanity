import {type ClientPerspective} from '@sanity/client'

import {hasReleaseInPerspective} from './apiVersionCapabilities'
import {isApiVersionBelow} from './compareApiVersion'

/** The first API version that takes a `perspective` parameter at all */
const PERSPECTIVES_API_VERSION = 'v2021-03-25'

/** The first API version that takes a perspective stack with releases in it */
const RELEASE_PERSPECTIVES_API_VERSION = 'v2025-02-19'

export interface UnsupportedPerspective {
  /** What the API version lacks: perspectives altogether, or stacks with releases in them */
  kind: 'perspective' | 'release'
  /** The first API version that takes it */
  requiredApiVersion: string
}

/**
 * Whether the API version refuses the perspective: the API answers a query that sends one it
 * does not know with a 400, so such a perspective is left off the request instead. Returns what
 * the version lacks, or `undefined` when it takes the perspective (or there is none to send).
 */
export function getUnsupportedPerspective(
  apiVersion: string,
  perspective: ClientPerspective | undefined,
): UnsupportedPerspective | undefined {
  if (perspective === undefined) return undefined

  if (
    hasReleaseInPerspective(perspective) &&
    isApiVersionBelow(apiVersion, RELEASE_PERSPECTIVES_API_VERSION)
  ) {
    return {kind: 'release', requiredApiVersion: RELEASE_PERSPECTIVES_API_VERSION}
  }

  if (isApiVersionBelow(apiVersion, PERSPECTIVES_API_VERSION)) {
    return {kind: 'perspective', requiredApiVersion: PERSPECTIVES_API_VERSION}
  }

  return undefined
}

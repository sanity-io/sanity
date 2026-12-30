import {type ReleaseDocument, type StackablePerspective} from '@sanity/client'

import {getDefaultVariant} from '../../perspective/getDefaultVariant'
import {getReleaseDocumentIdFromReleaseId} from '../../releases/util/getReleaseDocumentIdFromReleaseId'
import {getReleaseIdFromReleaseDocumentId} from '../../releases/util/getReleaseIdFromReleaseDocumentId'
import {getVariantTitle} from '../../variants/tool/util'
import {CapabilityError} from '../errors'
import {type WebMcpStudioState} from '../types'
import {clipText} from './resultBudget'

const MAX_TITLE_LENGTH = 80

/** @internal */
export interface ReleaseSummary {
  id: string
  title: string | null
  state: string
  publishAt?: string
}

/** @internal */
export const summarizeRelease = (release: ReleaseDocument): ReleaseSummary => {
  const {title, intendedPublishAt} = release.metadata
  return {
    id: getReleaseIdFromReleaseDocumentId(release._id),
    title: title ? clipText(title, MAX_TITLE_LENGTH) : null,
    state: release.state,
    publishAt: release.publishAt ?? intendedPublishAt,
  }
}

/** @internal */
export const findRelease = (
  {releases}: Pick<WebMcpStudioState, 'releases'>,
  version: string | undefined,
): ReleaseDocument | undefined =>
  version === undefined ? undefined : releases.get(getReleaseDocumentIdFromReleaseId(version))

/**
 * Rejects a version that does not exist, so that an agent does not take it for an empty one.
 *
 * @internal
 */
export const assertVersion = (
  state: Pick<WebMcpStudioState, 'releases'>,
  version: string | undefined,
): void => {
  if (version === undefined || version === 'drafts' || version === 'published') return
  if (findRelease(state, version)) return
  throw new CapabilityError(
    'NOT_FOUND',
    `There is no active release "${clipText(version, MAX_TITLE_LENGTH)}". Use "drafts", "published" or a release id from studio_get_context.`,
  )
}

/**
 * The perspectives to read `version` through, or what the user has selected without one.
 *
 * @internal
 */
export const getPerspectiveStack = (
  {perspective}: Pick<WebMcpStudioState, 'perspective'>,
  version?: string,
): StackablePerspective[] => {
  if (version === undefined || version === perspective.bundle) return perspective.perspectiveStack
  return version === 'drafts' || version === 'published' ? [version] : [version, 'drafts']
}

/** @internal */
export const getSelectedVariantName = ({
  perspective,
}: Pick<WebMcpStudioState, 'perspective'>): string | undefined =>
  getDefaultVariant(perspective.selectedVariantNames)

/** @internal */
export const summarizeSelectedVariant = (
  state: Pick<WebMcpStudioState, 'perspective'>,
): {name: string; title: string} | null => {
  const name = getSelectedVariantName(state)
  if (!name) return null
  const variant = getDefaultVariant(state.perspective.selectedVariants)
  return {name, title: variant ? clipText(getVariantTitle(variant), MAX_TITLE_LENGTH) : name}
}

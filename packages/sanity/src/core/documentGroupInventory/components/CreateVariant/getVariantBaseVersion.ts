import {type VersionInfoDocumentStub} from '../../../releases/store/types'
import {getReleaseIdFromReleaseDocumentId} from '../../../releases/util/getReleaseIdFromReleaseDocumentId'
import {isAgentBundleName} from '../../../store/agent/createAgentBundlesStore'
import {getVersionFromId} from '../../../util/draftUtils'
import {getDocumentVersionVariantId} from '../../../util/getDocumentVersionVariant'
import {getTargetDocument} from '../../../util/getTargetDocument'
import {type VariantId} from '../../../variants/types'
import {type VariantCreationBundle} from '../../machines/variantCreationMachine'

/**
 * The version a new variant copies when no other is picked: the version the studio falls back to
 * for the variant and the bundle it goes to, as the document pane shows it.
 *
 * 1. The variant's own draft, then its published version (as `findVariantCreateBaseDocument`
 *    does for the banner).
 * 2. For a release, the default version in that release.
 * 3. The default draft, then the default published version.
 * 4. Any other default version (a document that lives only in a release), then any version at all.
 *    Versions an agent proposes are left out, as Start from does not offer them.
 *
 * With no bundle (Add to not picked yet) it resolves as for drafts, and with no variant (the form
 * before one is picked) it starts at step 2. `undefined` only when the document has no version at
 * all.
 */
export function getVariantBaseVersion({
  variantId,
  bundle,
  versions,
}: {
  variantId: VariantId | undefined
  bundle: VariantCreationBundle | undefined
  versions: VersionInfoDocumentStub[]
}): VersionInfoDocumentStub | undefined {
  const variantVersion =
    typeof variantId === 'undefined'
      ? undefined
      : (getTargetDocument({bundle: 'drafts', variant: variantId, documentVersions: versions}) ??
        getTargetDocument({bundle: 'published', variant: variantId, documentVersions: versions}))

  if (variantVersion) {
    return variantVersion
  }

  const releaseVersion =
    bundle?.type === 'release'
      ? getTargetDocument({
          bundle: getReleaseIdFromReleaseDocumentId(bundle.releaseId),
          variant: undefined,
          documentVersions: versions,
        })
      : undefined

  return (
    releaseVersion ??
    getTargetDocument({bundle: 'drafts', variant: undefined, documentVersions: versions}) ??
    getTargetDocument({bundle: 'published', variant: undefined, documentVersions: versions}) ??
    fallbackVersion(versions)
  )
}

/** Step 4: any default version, then any version, never one in an agent's bundle. */
function fallbackVersion(versions: VersionInfoDocumentStub[]): VersionInfoDocumentStub | undefined {
  const offered = versions.filter((version) => !isAgentBundleName(getVersionFromId(version._id)))
  return offered.find((version) => !getDocumentVersionVariantId(version)) ?? offered[0]
}

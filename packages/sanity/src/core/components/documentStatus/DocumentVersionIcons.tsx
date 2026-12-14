import {HStack} from '@astryxdesign/core/HStack'
import * as stylex from '@stylexjs/stylex'

import {ReleaseAvatar} from '../../releases/components/ReleaseAvatar'
import {type VersionInfoDocumentStub} from '../../releases/store/types'
import {useActiveReleases} from '../../releases/store/useActiveReleases'
import {useWorkspace} from '../../studio/workspace'
import {getDocumentVersionVariantId} from '../../util/getDocumentVersionVariant'
import {VariantMark} from '../../variants/components/VariantMark'
import {useAllVariants} from '../../variants/store/useAllVariants'
import {getReleasePerspective} from './getReleasePerspective'

const styles = stylex.create({
  root: {
    flexBasis: 'auto',
    flexGrow: 0,
    flexShrink: 0,
  },
})

/**
 * Renders the variant rhombus (when the version belongs to a named variant) and the release
 * avatar that matches the version's bundle — published, draft, a release, or an anonymous
 * bundle. Looks up the release document and variant definition from the version stub.
 *
 * @internal
 */
export function DocumentVersionIcons({version}: {version: VersionInfoDocumentStub}) {
  const variantsEnabled = Boolean(useWorkspace().beta?.variants?.enabled)
  const {byId: releasesById} = useActiveReleases()
  const {byId: variantsById} = useAllVariants()

  const releaseRef = version._system.release?._ref
  const release = releaseRef ? releasesById.get(releaseRef) : undefined

  const variantId = getDocumentVersionVariantId(version)
  const variant = variantId ? variantsById.get(variantId) : undefined

  return (
    <HStack align="center" gap={1} xstyle={styles.root}>
      {variantsEnabled && variant ? <VariantMark size="inline" /> : null}
      <ReleaseAvatar
        fontSize={2}
        size="small"
        release={getReleasePerspective({release, version})}
        padding={0}
      />
    </HStack>
  )
}

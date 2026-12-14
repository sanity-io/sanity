import {HStack} from '@astryxdesign/core/HStack'
import {type ReleaseDocument} from '@sanity/client'
import {useTelemetry} from '@sanity/telemetry/react'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useMemo, type RefAttributes} from 'react'
import {IntentLink} from 'sanity/router'

import {StudioCard} from '../../../../astryx'
import {type PreviewLayoutKey} from '../../../../components/previews/types'
import {DocumentPreviewPresence} from '../../../../presence/DocumentPreviewPresence'
import {SanityDefaultPreview} from '../../../../preview/components/SanityDefaultPreview'
import {ReleaseAvatarIcon} from '../../../../releases/components/ReleaseAvatar'
import {getReleaseIdFromReleaseDocumentId} from '../../../../releases/util/getReleaseIdFromReleaseDocumentId'
import {useDocumentPresence} from '../../../../store/presence/useDocumentPresence'
import {useDocumentPreviewValues} from '../../../../tasks/hooks/useDocumentPreviewValues'
import {getPublishedId} from '../../../../util/draftUtils'
import {VariantDefinitionDocumentOpened} from '../../../__telemetry__/variants.telemetry'
import {encodeVariantLinkParam} from '../../../util/variantSelection'
import {isPublishedBundleId} from '../../util'
import {getPrimaryBundle} from '../releaseLane'
import {type DocumentInVariantGroup} from '../types'

const styles = stylex.create({
  noGrow: {
    flexBasis: 'auto',
    flexGrow: 0,
    flexShrink: 0,
  },
  link: {
    flex: 1,
    minWidth: 0,
  },
})

interface VariantDocumentPreviewProps {
  row: DocumentInVariantGroup
  releasesById: Map<string, ReleaseDocument>
  layout?: PreviewLayoutKey
  variantId?: string
}

// Leading badge that reuses the shared perspective-bar iconography, so a document's primary
// bundle is recognisable at a glance in the preview column too.
function PrimaryBundleIcon({
  row,
  releasesById,
}: {
  row: DocumentInVariantGroup
  releasesById: Map<string, ReleaseDocument>
}) {
  const primary = getPrimaryBundle(row, releasesById)
  if (!primary) return null

  return (
    <div {...stylex.props(styles.noGrow)}>
      {primary.kind === 'published' ? (
        // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
        <ReleaseAvatarIcon tone="positive" />
      ) : primary.kind === 'drafts' ? (
        // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
        <ReleaseAvatarIcon tone="caution" />
      ) : primary.release ? (
        <ReleaseAvatarIcon release={primary.release} />
      ) : (
        // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
        <ReleaseAvatarIcon tone="default" />
      )}
    </div>
  )
}

interface VariantDocumentPreviewLinkProps extends React.ComponentPropsWithoutRef<'a'> {
  publishedId: string
  documentType: string
  searchParams: Array<[string, string]> | undefined
}

function VariantDocumentPreviewLink({
  ref,
  publishedId,
  documentType,
  searchParams,
  ...linkProps
}: VariantDocumentPreviewLinkProps & RefAttributes<HTMLAnchorElement>) {
  return (
    <IntentLink
      {...linkProps}
      intent="edit"
      params={{
        id: publishedId,
        type: documentType,
      }}
      searchParams={searchParams}
      ref={ref}
    />
  )
}

function getVersionPerspectiveNavigation(
  bundleId: DocumentInVariantGroup['version']['bundleId'],
  variantId?: string,
): {
  bundle: 'published' | 'drafts' | 'release'
  perspectiveStack: string[]
  searchParams: Array<[string, string]> | undefined
} {
  const searchParams: Array<[string, string]> = variantId
    ? [['variant', encodeVariantLinkParam(variantId)]]
    : []

  if (isPublishedBundleId(bundleId)) {
    return {
      bundle: 'published',
      perspectiveStack: ['published'],
      searchParams: [...searchParams, ['perspective', 'published']],
    }
  }

  if (bundleId === 'drafts') {
    return {
      bundle: 'drafts',
      perspectiveStack: ['drafts'],
      searchParams: searchParams.length > 0 ? searchParams : undefined,
    }
  }

  return {
    bundle: 'release',
    perspectiveStack: [bundleId ?? '', 'drafts'],
    searchParams: [...searchParams, ['perspective', bundleId ?? '']],
  }
}

export function VariantDocumentPreview({
  row,
  releasesById,
  layout,
  variantId,
}: VariantDocumentPreviewProps): React.JSX.Element {
  const publishedId = getPublishedId(row.groupId)
  const documentPresence = useDocumentPresence(row.document._id)
  // Navigate to the same bundle the leading badge shows — the row's primary bundle (published →
  // drafts → releases), which is also what the "Appears in" chip leads with — so the icon and the
  // open target never disagree. `row.version` is the most-recently-updated version, which can be a
  // different bundle from the primary; falling back to it only when the primary can't be resolved.
  const {bundle, perspectiveStack, searchParams} = useMemo(() => {
    const primary = getPrimaryBundle(row, releasesById)
    const navBundleId =
      primary?.kind === 'published'
        ? undefined
        : primary?.kind === 'drafts'
          ? 'drafts'
          : primary?.release
            ? getReleaseIdFromReleaseDocumentId(primary.release._id)
            : row.version.bundleId
    return getVersionPerspectiveNavigation(navBundleId, variantId)
  }, [row, releasesById, variantId])

  const telemetry = useTelemetry()
  const handleOpen = useCallback(() => {
    telemetry.log(VariantDefinitionDocumentOpened, {bundle})
  }, [bundle, telemetry])

  const previewPresence = useMemo(
    () => documentPresence?.length > 0 && <DocumentPreviewPresence presence={documentPresence} />,
    [documentPresence],
  )

  const {isLoading: previewLoading, value: resolvedPreview} = useDocumentPreviewValues({
    documentId: row.document._id,
    documentType: row.document._type,
    perspectiveStack,
    // The table lists documents of the variant being viewed, so previews resolve in that variant
    // rather than whichever variant is selected globally
    variant: variantId,
  })

  return (
    <HStack align="center" gap={2}>
      <PrimaryBundleIcon releasesById={releasesById} row={row} />
      <StudioCard
        tone="inherit"
        as={VariantDocumentPreviewLink}
        publishedId={publishedId}
        documentType={row.document._type}
        searchParams={searchParams}
        onClick={handleOpen}
        radius={2}
        data-as="a"
        xstyle={styles.link}
      >
        <SanityDefaultPreview
          {...(resolvedPreview || {})}
          status={previewPresence}
          isPlaceholder={previewLoading}
          layout={layout}
        />
      </StudioCard>
    </HStack>
  )
}

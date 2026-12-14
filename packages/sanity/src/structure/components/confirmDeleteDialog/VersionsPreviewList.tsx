import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode, useMemo} from 'react'
import {useObservable} from 'react-rx'
import {type SchemaType, type TargetPerspective} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {StudioCard} from '../../../core/astryx'
import {getReleasePerspective} from '../../../core/components/documentStatus/getReleasePerspective'
import {useDocumentVersionTitle} from '../../../core/hooks/useDocumentVersionTitle'
import {useSchema} from '../../../core/hooks/useSchema'
import {SanityDefaultPreview} from '../../../core/preview/components/SanityDefaultPreview'
import {
  getPreviewStateObservable,
  type PreviewState,
} from '../../../core/preview/utils/getPreviewStateObservable'
import {getPreviewValueWithFallback} from '../../../core/preview/utils/getPreviewValueWithFallback'
import {ReleaseAvatarIcon} from '../../../core/releases/components/ReleaseAvatar'
import {ReleaseTitle} from '../../../core/releases/components/ReleaseTitle'
import {useDocumentVersions} from '../../../core/releases/hooks/useDocumentVersions'
import {type VersionInfoDocumentStub} from '../../../core/releases/store/types'
import {useActiveReleases} from '../../../core/releases/store/useActiveReleases'
import {PUBLISHED} from '../../../core/releases/util/const'
import {getReleaseIdFromReleaseDocumentId} from '../../../core/releases/util/getReleaseIdFromReleaseDocumentId'
import {getReleaseTone} from '../../../core/releases/util/getReleaseTone'
import {isDraftPerspective} from '../../../core/releases/util/util'
import {useDocumentPreviewStore} from '../../../core/store/datastores'
import {getPublishedId, getVersionFromId, isVersionId} from '../../../core/util/draftUtils'
import {getDocumentVariantType} from '../../../core/util/getDocumentVariantType'
import {getDocumentVersionVariantId} from '../../../core/util/getDocumentVersionVariant'
import {getVariantId} from '../../../core/variants/tool/util'
import {type VariantId} from '../../../core/variants/types'

type BadgeTone = ReturnType<typeof getReleaseTone>

const styles = stylex.create({
  pill: {
    borderRadius: 9999,
  },
  pillInner: {
    backgroundColor: 'transparent',
  },
  pillContent: {
    paddingBlock: primitives['--sanity-space-2'],
    paddingRight: primitives['--sanity-space-3'],
    paddingLeft: primitives['--sanity-space-2'],
  },
  ellipsisText: {
    maxWidth: 120,
  },
  // A variant version's badge names the variant and the bundle, so it gets more room.
  variantEllipsisText: {
    maxWidth: 220,
  },
  badgeText: {
    color: 'var(--card-fg-color)',
  },
})

const INITIAL_PREVIEW_STATE: PreviewState = {snapshot: null, isLoading: true, original: null}

function VersionBadge({
  avatar,
  tone,
  children,
}: {
  avatar: TargetPerspective
  tone: BadgeTone
  children: ReactNode
}) {
  return (
    <StudioCard border xstyle={styles.pill}>
      <StudioCard tone={tone} xstyle={[styles.pill, styles.pillInner]}>
        <HStack align="center" gap={2} xstyle={styles.pillContent}>
          <ReleaseAvatarIcon release={avatar} />
          {children}
        </HStack>
      </StudioCard>
    </StudioCard>
  )
}

function VersionBadgeText({
  variant = false,
  children,
}: {
  /** A variant version's badge names the variant and the bundle, so it gets more room. */
  variant?: boolean
  children: ReactNode
}) {
  return (
    <Text
      as="div"
      color="inherit"
      hasCapsize
      hasTruncateTooltip={false}
      maxLines={1}
      type="label"
      xstyle={[styles.badgeText, variant ? styles.variantEllipsisText : styles.ellipsisText]}
    >
      {children}
    </Text>
  )
}

/** A draft, published or release version outside any variant, whose id names its bundle. */
const BundleVersionItemPreview = ({
  versionId,
  schemaType,
}: {
  versionId: string
  schemaType: SchemaType
}) => {
  const {t} = useTranslation()

  const documentPreviewStore = useDocumentPreviewStore()
  const documentVariant = getDocumentVariantType(versionId)
  const {data: releases} = useActiveReleases()
  const previewStateObservable = useMemo(() => {
    const perspectiveStack = [
      documentVariant === 'version'
        ? (getVersionFromId(versionId) as string)
        : documentVariant === 'published'
          ? 'published'
          : 'drafts',
    ]
    return getPreviewStateObservable(
      documentPreviewStore,
      schemaType,
      getPublishedId(versionId),
      perspectiveStack,
    )
  }, [documentPreviewStore, schemaType, versionId, documentVariant])

  const {
    snapshot,
    original,
    isLoading: previewIsLoading,
  } = useObservable(previewStateObservable, INITIAL_PREVIEW_STATE)
  const release = useMemo(() => {
    if (documentVariant !== 'version') {
      return undefined
    }
    return releases.find(
      (r) => getReleaseIdFromReleaseDocumentId(r._id) === getVersionFromId(versionId),
    )
  }, [releases, versionId, documentVariant])

  const systemTitle = useMemo(() => {
    if (documentVariant === 'version') return undefined
    return documentVariant === 'published' ? t('release.chip.published') : t('release.chip.draft')
  }, [documentVariant, t])

  const tone = release
    ? getReleaseTone(release)
    : documentVariant === 'published'
      ? 'positive'
      : 'caution'

  return (
    <SanityDefaultPreview
      {...getPreviewValueWithFallback({
        snapshot,
        original,
        fallback: {
          _id: versionId,
          _type: schemaType.name,
        },
      })}
      isPlaceholder={previewIsLoading}
      icon={schemaType.icon}
      layout={'default'}
      status={
        <VersionBadge
          avatar={documentVariant === 'version' && release ? release : documentVariant}
          tone={tone}
        >
          {documentVariant === 'version' ? (
            <ReleaseTitle
              title={release?.metadata?.title}
              fallback={getVersionFromId(versionId) as string}
            >
              {({displayTitle}) => <VersionBadgeText>{displayTitle}</VersionBadgeText>}
            </ReleaseTitle>
          ) : (
            <VersionBadgeText>{systemTitle}</VersionBadgeText>
          )}
        </VersionBadge>
      }
    />
  )
}

/**
 * A version of a variant. Its id carries an opaque scope rather than its bundle, so the preview
 * and the badge read the variant and the bundle from its `_system`: the preview shows the variant's
 * own content, and the badge names the variant and the bundle, as the inventory does.
 */
const VariantVersionItemPreview = ({
  version,
  variantId,
  schemaType,
}: {
  version: VersionInfoDocumentStub
  variantId: VariantId
  schemaType: SchemaType
}) => {
  const documentPreviewStore = useDocumentPreviewStore()
  const {byId: releasesById} = useActiveReleases()
  const releaseId = version._system.release?._ref
  const release = releaseId ? releasesById.get(releaseId) : undefined
  // `drafts`, a release or agent bundle id, or nothing for the variant's published version
  const bundle = version._system.bundleId ?? PUBLISHED

  const previewStateObservable = useMemo(
    () =>
      getPreviewStateObservable(
        documentPreviewStore,
        schemaType,
        getPublishedId(version._id),
        [bundle],
        undefined,
        getVariantId(variantId),
      ),
    [bundle, documentPreviewStore, schemaType, variantId, version._id],
  )
  const {snapshot, original, isLoading} = useObservable(
    previewStateObservable,
    INITIAL_PREVIEW_STATE,
  )
  const {title} = useDocumentVersionTitle({version})

  const perspective = getReleasePerspective({release, version})
  // The Draft pill's orange, as for a draft outside any variant
  const tone = isDraftPerspective(perspective) ? 'caution' : getReleaseTone(perspective)

  return (
    <SanityDefaultPreview
      {...getPreviewValueWithFallback({
        snapshot,
        original,
        fallback: {
          _id: version._id,
          _type: schemaType.name,
        },
      })}
      isPlaceholder={isLoading}
      icon={schemaType.icon}
      layout={'default'}
      status={
        <VersionBadge avatar={perspective} tone={tone}>
          <VersionBadgeText variant>{title}</VersionBadgeText>
        </VersionBadge>
      }
    />
  )
}

const VersionItemPreview = ({
  versionId,
  schemaType,
}: {
  versionId: string
  schemaType: SchemaType
}) => {
  // Only the version's `_system` says whether it belongs to a variant: a variant version's id has
  // the same shape as a release version's
  const {versions, loading} = useDocumentVersions({documentId: versionId})
  const version = versions.find(({_id}) => _id === versionId)
  const variantId = getDocumentVersionVariantId(version)

  if (version && variantId) {
    return (
      <VariantVersionItemPreview version={version} variantId={variantId} schemaType={schemaType} />
    )
  }
  if (loading && isVersionId(versionId)) {
    return <SanityDefaultPreview isPlaceholder icon={schemaType.icon} layout={'default'} />
  }
  return <BundleVersionItemPreview versionId={versionId} schemaType={schemaType} />
}

/**
 * Given a document id and type, returns a list of the versions of the document with all the previews
 * Also indicates the version of the document in a badge next to the preview.
 *
 */
export const VersionsPreviewList = ({
  documentType,
  documentVersions,
}: {
  documentType: string
  documentVersions: string[]
}) => {
  const schema = useSchema()

  const schemaType = schema.get(documentType)
  if (!schemaType) {
    throw new Error(`Schema type ${documentType} not found`)
  }

  return (
    <StudioCard border padding={1} radius={2}>
      <VStack>
        {documentVersions?.map((version) => (
          <VersionItemPreview key={version} versionId={version} schemaType={schemaType} />
        ))}
      </VStack>
    </StudioCard>
  )
}

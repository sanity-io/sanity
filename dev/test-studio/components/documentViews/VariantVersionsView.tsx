import {Button} from '@astryxdesign/core/Button'
import {Card} from '@astryxdesign/core/Card'
import {CodeBlock} from '@astryxdesign/core/CodeBlock'
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog'
import {Heading} from '@astryxdesign/core/Heading'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Link} from '@astryxdesign/core/Link'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {media, primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type SanityClient} from '@sanity/client'
import {LaunchIcon} from '@sanity/icons/Launch'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useMemo, useState} from 'react'
import {useObservable} from 'react-rx'
import {catchError, combineLatest, map, of, type Observable} from 'rxjs'
import {
  useClient,
  useDateTimeFormat,
  usePerspective,
  useDocumentPreviewStore,
  useDocumentVersions,
} from 'sanity'
import {
  getDefaultVariant,
  getPublishedId,
  getReleaseIdFromReleaseDocumentId,
  getVariantTitle,
  isRecord,
  useActiveReleases,
  VARIANTS_STUDIO_CLIENT_OPTIONS,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver'
import {getTargetDocument} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'

const styles = stylex.create({
  grid: {
    display: 'grid',
    gap: primitives['--sanity-space-4'],
    gridTemplateColumns: {
      default: 'repeat(1, minmax(0, 1fr))',
      [media.media2]: 'repeat(2, minmax(0, 1fr))',
    },
  },
  fill: {minHeight: '100%'},
})

const DOCUMENT_QUERY = '*[_id == $id][0]'

type VersionSnapshot = {
  _id?: string
  title?: string
  _updatedAt?: string
} | null

type VersionSlot = {
  label: string
  contextTitle?: string
  snapshot: VersionSnapshot
  status: 'loading' | 'not-found' | 'ready' | 'no-variant' | 'no-release'
}

type VersionSnapshots = {
  published: VersionSnapshot
  draft: VersionSnapshot
  variantPublished: VersionSnapshot
  variantDraft: VersionSnapshot
  release: VersionSnapshot
}

const EMPTY_SNAPSHOTS: VersionSnapshots = {
  published: null,
  draft: null,
  variantPublished: null,
  variantDraft: null,
  release: null,
}

const SNAPSHOT_PATHS = ['title', '_updatedAt', '_id'] as const

type DocumentJsonState = {
  document: unknown
  loading: boolean
  error?: string
}

const INITIAL_DOCUMENT_JSON_STATE: DocumentJsonState = {
  document: undefined,
  loading: true,
}

function buildDocumentQueryUrl(client: SanityClient, documentId: string): string {
  const searchParams = new URLSearchParams()
  searchParams.set('query', DOCUMENT_QUERY)
  searchParams.set('$id', JSON.stringify(documentId))
  searchParams.set('perspective', 'raw')

  return client.getUrl(client.getDataUrl('query', `?${searchParams.toString()}`))
}

function observeSnapshot(
  documentPreviewStore: ReturnType<typeof useDocumentPreviewStore>,
  id: string | undefined,
): Observable<VersionSnapshot> {
  if (!id) {
    return of(null)
  }

  return documentPreviewStore
    .observePaths({_id: id}, [...SNAPSHOT_PATHS])
    .pipe(map((value) => (isRecord(value) ? (value as VersionSnapshot) : null)))
}

function useVariantVersionSnapshots(documentId: string) {
  const publishedId = getPublishedId(documentId)
  const {versions, loading: versionsLoading} = useDocumentVersions({documentId: publishedId})
  const {selectedVariants, selectedReleaseId} = usePerspective()
  const selectedVariant = getDefaultVariant(selectedVariants)
  const {data: releases = []} = useActiveReleases()
  const documentPreviewStore = useDocumentPreviewStore()

  const variantTitle = selectedVariant ? getVariantTitle(selectedVariant) : undefined
  const selectedRelease = useMemo(
    () =>
      selectedReleaseId
        ? releases.find(
            (release) => getReleaseIdFromReleaseDocumentId(release._id) === selectedReleaseId,
          )
        : undefined,
    [releases, selectedReleaseId],
  )
  const releaseTitle = selectedRelease?.metadata.title?.trim() || selectedReleaseId || undefined

  const stubs = useMemo(() => {
    return {
      published: getTargetDocument({
        bundle: 'published',
        variant: undefined,
        documentVersions: versions,
      }),
      draft: getTargetDocument({bundle: 'drafts', variant: undefined, documentVersions: versions}),
      release: selectedReleaseId
        ? getTargetDocument({
            bundle: selectedReleaseId,
            variant: selectedVariant?._id,
            documentVersions: versions,
          })
        : undefined,
      variantPublished: selectedVariant
        ? getTargetDocument({
            bundle: 'published',
            variant: selectedVariant._id,
            documentVersions: versions,
          })
        : undefined,
      variantDraft: selectedVariant
        ? getTargetDocument({
            bundle: 'drafts',
            variant: selectedVariant._id,
            documentVersions: versions,
          })
        : undefined,
    }
  }, [selectedReleaseId, selectedVariant, versions])

  const snapshots$ = useMemo(
    () =>
      combineLatest({
        published: observeSnapshot(documentPreviewStore, stubs.published?._id),
        draft: observeSnapshot(documentPreviewStore, stubs.draft?._id),
        release: observeSnapshot(documentPreviewStore, stubs.release?._id),
        variantPublished: observeSnapshot(documentPreviewStore, stubs.variantPublished?._id),
        variantDraft: observeSnapshot(documentPreviewStore, stubs.variantDraft?._id),
      }),
    [documentPreviewStore, stubs],
  )

  const snapshots = useObservable(snapshots$, EMPTY_SNAPSHOTS)

  const slots: VersionSlot[] = useMemo(() => {
    const toSlot = (
      label: string,
      snapshot: VersionSnapshot,
      stubExists: boolean,
      options?: {
        requiresVariant?: boolean
        requiresRelease?: boolean
        contextTitle?: string
      },
    ): VersionSlot => {
      const {requiresVariant = false, requiresRelease = false, contextTitle} = options ?? {}

      if (versionsLoading) {
        return {label, contextTitle, snapshot: null, status: 'loading'}
      }

      if (requiresVariant && !selectedVariant) {
        return {label, contextTitle, snapshot: null, status: 'no-variant'}
      }

      if (requiresRelease && !selectedReleaseId) {
        return {label, contextTitle, snapshot: null, status: 'no-release'}
      }

      if (!stubExists) {
        return {label, contextTitle, snapshot: null, status: 'not-found'}
      }

      return {label, contextTitle, snapshot, status: 'ready'}
    }

    const orderedSlots: VersionSlot[] = [
      toSlot('Published', snapshots.published, Boolean(stubs.published)),
      toSlot('Draft', snapshots.draft, Boolean(stubs.draft)),
    ]

    if (selectedVariant) {
      orderedSlots.push(
        toSlot('Published variant', snapshots.variantPublished, Boolean(stubs.variantPublished), {
          requiresVariant: true,
          contextTitle: variantTitle,
        }),
      )
      orderedSlots.push(
        toSlot('Draft variant', snapshots.variantDraft, Boolean(stubs.variantDraft), {
          requiresVariant: true,
          contextTitle: variantTitle,
        }),
      )
    }

    if (selectedReleaseId) {
      orderedSlots.push(
        toSlot('Release variant', snapshots.release, Boolean(stubs.release), {
          requiresRelease: true,
          contextTitle: releaseTitle,
        }),
      )
    }

    return orderedSlots
  }, [
    releaseTitle,
    selectedReleaseId,
    selectedVariant,
    snapshots,
    stubs,
    variantTitle,
    versionsLoading,
  ])

  return {releaseTitle, selectedReleaseId, selectedVariant, slots, variantTitle, versionsLoading}
}

function formatUpdatedAt(
  dateFormatter: Intl.DateTimeFormat,
  updatedAt: string | undefined,
): string | undefined {
  if (!updatedAt) {
    return undefined
  }

  const date = new Date(updatedAt)
  if (Number.isNaN(date.getTime())) {
    return undefined
  }

  return dateFormatter.format(date)
}

function observeFullDocument(
  documentPreviewStore: ReturnType<typeof useDocumentPreviewStore>,
  id: string,
): Observable<unknown> {
  return documentPreviewStore.observeDocument(id)
}

function DocumentJsonDialog(props: {documentId: string; label: string; onClose: () => void}) {
  const {documentId, label, onClose} = props
  const documentPreviewStore = useDocumentPreviewStore()

  const documentState$ = useMemo(
    () =>
      observeFullDocument(documentPreviewStore, documentId).pipe(
        map((result): DocumentJsonState => ({
          document: result ?? null,
          loading: false,
        })),
        catchError((observeError: unknown): Observable<DocumentJsonState> =>
          of({
            document: undefined,
            loading: false,
            error: observeError instanceof Error ? observeError.message : 'Failed to load document',
          }),
        ),
      ),
    [documentId, documentPreviewStore],
  )

  const {document, loading, error} = useObservable(documentState$, INITIAL_DOCUMENT_JSON_STATE)

  return (
    <Dialog
      isOpen
      id={`variant-versions-document-${documentId}`}
      onOpenChange={onClose}
      width="var(--sanity-container-4)"
      padding={0}
    >
      <DialogHeader title={`${label} document`} onOpenChange={onClose} />
      <VStack isScrollable padding={5} style={{maxHeight: '70vh'}}>
        {loading && (
          <Text type="supporting" color="secondary" as="div">
            Loading document…
          </Text>
        )}
        {!loading && error && (
          <Text type="supporting" color="secondary" as="div">
            {error}
          </Text>
        )}
        {!loading && !error && (
          <CodeBlock code={JSON.stringify(document, null, 2)} language="json" size="sm" />
        )}
      </VStack>
    </Dialog>
  )
}

function VersionSlotCard({label, contextTitle, snapshot, status}: VersionSlot) {
  const client = useClient(VARIANTS_STUDIO_CLIENT_OPTIONS)
  const dateFormatter = useDateTimeFormat({dateStyle: 'medium', timeStyle: 'short'})
  const formattedUpdatedAt = formatUpdatedAt(dateFormatter, snapshot?._updatedAt)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | undefined>(undefined)
  const documentId = snapshot?._id
  const queryUrl = documentId ? buildDocumentQueryUrl(client, documentId) : undefined

  const handleOpenDialog = useCallback(() => {
    setDialogOpen(true)
  }, [])

  const handleCloseDialog = useCallback(() => {
    setDialogOpen(false)
  }, [])

  const handleDelete = useCallback(async () => {
    if (!documentId) {
      return
    }

    setDeleting(true)
    setDeleteError(undefined)

    try {
      await client.delete(documentId)
    } catch (deleteErr: unknown) {
      setDeleteError(deleteErr instanceof Error ? deleteErr.message : 'Failed to delete document')
    }
    setDeleting(false)
  }, [client, documentId])

  return (
    <>
      <Card padding={5} elevation="med">
        <VStack gap={3}>
          <VStack gap={1}>
            <Text weight="semibold" as="div">
              {label}
            </Text>
            {contextTitle && (
              <Text type="supporting" color="secondary" as="div">
                {contextTitle}
              </Text>
            )}
          </VStack>
          {status === 'loading' && (
            <Text type="supporting" color="secondary" as="div">
              Loading…
            </Text>
          )}
          {status === 'no-variant' && (
            <Text type="supporting" color="secondary" as="div">
              Select a variant in the perspective bar
            </Text>
          )}
          {status === 'no-release' && (
            <Text type="supporting" color="secondary" as="div">
              Select a release in the perspective bar
            </Text>
          )}
          {status === 'not-found' && (
            <Text type="supporting" color="secondary" as="div">
              Not found
            </Text>
          )}
          {status === 'ready' && (
            <VStack gap={2}>
              <HStack>
                <Text type="supporting" weight="semibold" as="div">
                  Title:{' '}
                </Text>
                <Text type="supporting" as="div">
                  {snapshot?.title ?? (
                    <Text color="secondary" as="div">
                      (empty)
                    </Text>
                  )}
                </Text>
              </HStack>
              <HStack>
                <Text type="supporting" as="div">
                  <Text type="supporting" weight="semibold" as="span">
                    Last updated at:{' '}
                  </Text>
                  {formattedUpdatedAt ?? (
                    <Text color="secondary" as="span">
                      (unknown)
                    </Text>
                  )}
                </Text>
              </HStack>
              <HStack>
                <Text type="supporting" weight="semibold" as="div">
                  ID:{' '}
                </Text>
                <Text type="supporting" as="div">
                  {snapshot?._id ?? (
                    <Text color="secondary" as="div">
                      (unknown)
                    </Text>
                  )}
                </Text>
              </HStack>
              {queryUrl && documentId && (
                <VStack gap={2}>
                  <Text type="supporting" as="div">
                    <Link href={queryUrl} isExternalLink type="inherit">
                      See document <Icon size="sm" icon={LaunchIcon} />
                    </Link>
                  </Text>
                  <Button
                    variant="secondary"
                    onClick={handleOpenDialog}
                    label="View document JSON"
                  />
                  <Button
                    isDisabled={deleting}
                    variant="destructive"
                    onClick={handleDelete}
                    label={deleting ? 'Deleting…' : 'Delete version'}
                  />
                  {deleteError && (
                    <Text type="supporting" color="secondary" as="div">
                      {deleteError}
                    </Text>
                  )}
                </VStack>
              )}
            </VStack>
          )}
        </VStack>
      </Card>
      {dialogOpen && documentId && (
        <DocumentJsonDialog documentId={documentId} label={label} onClose={handleCloseDialog} />
      )}
    </>
  )
}

export function VariantVersionsView(props: {documentId: string}) {
  const {documentId} = props
  const {releaseTitle, selectedReleaseId, selectedVariant, slots, variantTitle, versionsLoading} =
    useVariantVersionSnapshots(documentId)

  return (
    <VStack isScrollable xstyle={styles.fill} padding={5}>
      <VStack gap={5}>
        <VStack gap={2}>
          <Heading level={2}>Variant versions</Heading>
          <Text type="supporting" color="secondary" as="div">
            Document group: {getPublishedId(documentId)}
          </Text>
          {selectedReleaseId && (
            <Text type="supporting" color="secondary" as="div">
              Selected release: {releaseTitle ?? selectedReleaseId}
            </Text>
          )}
          {selectedVariant ? (
            <Text type="supporting" color="secondary" as="div">
              Selected variant: {variantTitle ?? selectedVariant._id}
            </Text>
          ) : (
            <Text type="supporting" color="secondary" as="div">
              No variant selected — variant slots require a variant in the perspective bar.
            </Text>
          )}
          {versionsLoading && (
            <Text type="supporting" color="secondary" as="div">
              Resolving document versions…
            </Text>
          )}
        </VStack>
        <div {...stylex.props(styles.grid)}>
          {slots.map((slot) => (
            <VersionSlotCard key={slot.label} {...slot} />
          ))}
        </div>
      </VStack>
    </VStack>
  )
}

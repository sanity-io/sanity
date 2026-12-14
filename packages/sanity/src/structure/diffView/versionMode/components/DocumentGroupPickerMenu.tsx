import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {LockIcon} from '@sanity/icons/Lock'
import {
  Badge,
  // oxlint-disable-next-line no-restricted-imports -- we need more control over how the `Button` component is rendered
  Button,
  LayerProvider,
  useClickOutsideEvent,
} from '@sanity/ui'
import * as stylex from '@stylexjs/stylex'
import {type ComponentType, type RefAttributes, useMemo, useRef, useState} from 'react'
import {type ReleaseDocument, useWorkspace} from 'sanity'
import {useTranslation} from 'sanity/i18n'
import {Flex} from 'ui5'

import {DocumentVersionIcons} from '../../../../core/components/documentStatus/DocumentVersionIcons'
import {DocumentGroupInventory} from '../../../../core/documentGroupInventory/components/DocumentGroupInventory'
import {useDocumentVersionTitle} from '../../../../core/hooks/useDocumentVersionTitle'
import {useDocumentVersions} from '../../../../core/releases/hooks/useDocumentVersions'
import {type VersionInfoDocumentStub} from '../../../../core/releases/store/types'
import {useActiveReleases} from '../../../../core/releases/store/useActiveReleases'
import {getReleaseTone} from '../../../../core/releases/util/getReleaseTone'
import {isReleaseScheduledOrScheduling} from '../../../../core/releases/util/util'
import {isAgentBundleName} from '../../../../core/store/agent/createAgentBundlesStore'
import {getPublishedId, getVersionFromId} from '../../../../core/util/draftUtils'
import {useAllVariants} from '../../../../core/variants/store/useAllVariants'
import {Popover} from '../../../../ui-components/popover/Popover'
import {structureLocaleNamespace} from '../../../i18n'

const styles = stylex.create({
  documentGroupPickerMenuPopover: {
    display: 'flex',
    flexDirection: 'column',
    inlineSize: `min(calc(${primitives['--sanity-container-0']} * 1.5), calc(100vw - (${primitives['--sanity-space-3']} * 2)))`,
    maxBlockSize: '75vh',
  },
})

/**
 * A document selector driven by the document group inventory's sets: lists every version of the
 * document group (variants, releases, draft/published, anonymous bundles) and navigates the diff
 * view to the picked document.
 */
export const DocumentGroupPickerMenu: ComponentType<{
  role: 'previous' | 'next'
  /** The picked document. Without an id, nothing is picked yet and the button asks for a pick. */
  document: {
    type: string
    id?: string
  }
  /** The document whose group is listed. Defaults to the picked document; needed when none is picked. */
  groupDocumentId?: string
  onSelectDocument: (documentId: string) => void
}> = ({role, document, groupDocumentId, onSelectDocument}) => {
  const {t: tCore} = useTranslation()
  const {t: tStructure} = useTranslation(structureLocaleNamespace)
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement | null>(null)
  const popoverRef = useRef<HTMLDivElement | null>(null)
  // The empty and missing picker labels belong to Content Variants; without it, main's labels
  const variantsEnabled = Boolean(useWorkspace().beta?.variants?.enabled)
  const groupId = groupDocumentId ?? document.id ?? ''
  // The version list loads apart from the variants and releases. Until it has, the picked version
  // is not found, and the button would fall back to the raw scope id from the URL.
  const {versions, loading: versionsLoading} = useDocumentVersions({
    documentId: getPublishedId(groupId),
  })
  const version = versions.find((v) => v._id === document.id)
  const {loading: variantsLoading, error: variantsError} = useAllVariants()
  const {byId: releasesById, loading: releasesLoading, error: releasesError} = useActiveReleases()

  const release = version?._system.release?._ref
    ? releasesById.get(version._system.release?._ref)
    : undefined

  useClickOutsideEvent(
    () => setOpen(false),
    () => [buttonRef.current, popoverRef.current],
  )

  if (variantsError || releasesError) {
    return (
      <Badge tone="critical" radius={3}>
        {tStructure(
          variantsError
            ? 'compare-version.error.loadVersions.title'
            : 'compare-version.error.loadReleases.title',
        )}
      </Badge>
    )
  }

  const handleClick = () => setOpen((currentOpen) => !currentOpen)

  return (
    <LayerProvider>
      <Popover
        ref={popoverRef}
        content={
          <div {...stylex.props(styles.documentGroupPickerMenuPopover)}>
            <DocumentGroupInventory
              mode="readOnly"
              location="compare_versions_menu"
              documentId={groupId}
              documentType={document.type}
              // A side with no pick yet highlights nothing; without an id the inventory would
              // highlight the document itself, the Reference's version
              selectedId={document.id ?? ''}
              onSelect={(selected) => {
                setOpen(false)
                onSelectDocument(selected._id)
              }}
            />
          </div>
        }
        placement="bottom-start"
        padding={0}
        open={open}
        portal
      >
        {version ? (
          <DocumentGroupPickerButton
            ref={buttonRef}
            role={role}
            onClick={() => setOpen((currentOpen) => !currentOpen)}
            version={version}
            release={release}
          />
        ) : (
          <Button
            type="button"
            mode="ghost"
            padding={2}
            ref={buttonRef}
            data-testid={`diff-view-document-picker-${role}`}
            onClick={handleClick}
            iconRight={
              release && isReleaseScheduledOrScheduling(release) ? <LockIcon /> : undefined
            }
            tone={'neutral'}
            text={
              document.id === undefined
                ? tStructure('compare-versions.picker.placeholder')
                : !variantsEnabled
                  ? // Without Variants, main's label: the raw id while the version is not found
                    variantsLoading || releasesLoading
                    ? tCore('common.loading')
                    : (getVersionFromId(document.id) ?? document.id)
                  : variantsLoading || releasesLoading || versionsLoading
                    ? tCore('common.loading')
                    : // Loaded, and the URL names no version of this document
                      tStructure('compare-versions.picker.missing')
            }
          />
        )}
      </Popover>
    </LayerProvider>
  )
}

function DocumentGroupPickerButton({
  role,
  ref,
  onClick,
  version,
  release,
}: {
  release: ReleaseDocument | undefined
  role: 'previous' | 'next'
  onClick: () => void
  version: VersionInfoDocumentStub
} & RefAttributes<HTMLButtonElement>) {
  const {title, isTruncated, fullTitle} = useDocumentVersionTitle({version})

  const isDraftVersion = version._system.bundleId === 'drafts'
  const isPublishedVersion = !version._system.bundleId

  const tone = useMemo(() => {
    if (isAgentBundleName(version._system.bundleId)) {
      return 'suggest'
    }
    if (isDraftVersion || isPublishedVersion) {
      return isPublishedVersion ? 'positive' : 'neutral'
    }
    if (release) {
      return getReleaseTone(release)
    }
    return 'neutral'
  }, [version, isDraftVersion, isPublishedVersion, release])

  return (
    <Button
      type="button"
      mode="ghost"
      padding={2}
      ref={ref}
      data-testid={`diff-view-document-picker-${role}`}
      onClick={onClick}
      iconRight={release && isReleaseScheduledOrScheduling(release) ? <LockIcon /> : undefined}
      tone={tone}
      text={
        <Flex gap={1}>
          <DocumentVersionIcons version={version} />
          <span title={isTruncated ? fullTitle : undefined}>{title}</span>
        </Flex>
      }
      style={{
        maxWidth: 'calc(100% - 50px)',
        textOverflow: 'ellipsis',
      }}
    />
  )
}

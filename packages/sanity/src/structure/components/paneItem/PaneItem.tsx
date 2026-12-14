import {Badge} from '@astryxdesign/core/Badge'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import {DocumentIcon} from '@sanity/icons/Document'
import {FolderIcon} from '@sanity/icons/Folder'
import {
  isSanityDocument,
  type PreviewValue,
  type SanityDocument,
  type SchemaType,
  type SortOrdering,
} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {
  type ComponentType,
  type MouseEvent,
  startTransition,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {type GeneralPreviewLayoutKey, useNumberFormat} from 'sanity'

import {DocumentVersionsStatusIndicator} from '../../../core/components/documentStatusIndicator/DocumentVersionsStatusIndicator'
import {PreviewCard} from '../../../core/components/previewCard/PreviewCard'
import {type FIXME} from '../../../core/FIXME'
import {useEditState} from '../../../core/hooks/useEditState'
import {useSchema} from '../../../core/hooks/useSchema'
import {SanityDefaultPreview} from '../../../core/preview/components/SanityDefaultPreview'
import {useDocumentVersions} from '../../../core/releases/hooks/useDocumentVersions'
import {useDocumentPreviewStore} from '../../../core/store/datastores'
import {useDocumentPresence} from '../../../core/store/presence/useDocumentPresence'
import {getPublishedId} from '../../../core/util/draftUtils'
import {DOCUMENT_GROUP_INSPECTOR_NAME} from '../../panes/document/constants'
import {MissingSchemaType} from '../MissingSchemaType'
import {usePaneRouter} from '../paneRouter/usePaneRouter'
import {PaneItemPreview} from './PaneItemPreview'

const styles = stylex.create({
  chevron: {
    width: primitives['--sanity-font-text-1-icon-size'],
    height: primitives['--sanity-font-text-1-icon-size'],
    margin: '-0.375rem',
  },
  chevronWrapper: {
    opacity: 0.5,
  },
  // v4 space index of a margin, as a CSS value
  margin: (value: string) => ({margin: value}),
  marginTop: (value: string) => ({marginTop: value}),
  marginBottom: (value: string) => ({marginBottom: value}),
})

/** The `--sanity-space-N` token of a v4 space index. */
function space(index: number): string {
  return `var(--sanity-space-${index})`
}

interface PaneItemProps {
  id: string
  count?: number
  layout?: GeneralPreviewLayoutKey
  icon?: ComponentType<any> | false
  pressed?: boolean
  selected?: boolean
  sortOrder?: Pick<SortOrdering, 'by'>
  singletonDocumentId?: string
  title?: string
  value?: PreviewValue | SanityDocument
  schemaType?: SchemaType
  /** v4 space index */
  margin?: number
  /** v4 space index */
  marginBottom?: number
  /** v4 space index */
  marginTop?: number
}

/**
 * Return `false` if we explicitly disable the icon.
 * Otherwise return the passed icon or the schema type icon as a backup.
 */
function getIconWithFallback(
  icon: ComponentType<any> | false | undefined,
  schemaType: SchemaType | undefined,
  defaultIcon: ComponentType<any>,
): ComponentType<any> | false {
  if (icon === false) {
    return false
  }

  return icon || (schemaType && schemaType.icon) || defaultIcon || false
}

export function PaneItem(props: PaneItemProps) {
  const {
    count,
    icon,
    id,
    layout = 'default',
    pressed,
    schemaType,
    selected,
    sortOrder,
    singletonDocumentId,
    title,
    value,
    margin,
    marginBottom,
    marginTop,
  } = props
  const schema = useSchema()
  const documentPreviewStore = useDocumentPreviewStore()
  const numberFormat = useNumberFormat()
  const {ChildLink, groupIndex, routerPanesState} = usePaneRouter()
  // The document pane to the right has the document group inventory (Manage versions) open: the
  // next document opens with it open too, so going down the list does not close it. Closing it
  // removes the param from that pane, and with it the carrying.
  const isDocument = Boolean(value && isSanityDocument(value))
  const childParameters =
    isDocument &&
    routerPanesState[groupIndex + 1]?.[0]?.params?.inspect === DOCUMENT_GROUP_INSPECTOR_NAME
      ? {inspect: DOCUMENT_GROUP_INSPECTOR_NAME}
      : undefined
  const documentId = singletonDocumentId ?? id
  const documentPresence = useDocumentPresence(documentId)
  const hasSchemaType = Boolean(schemaType && schemaType.name && schema.get(schemaType.name))
  const [clicked, setClicked] = useState<boolean>(false)

  const preview = useMemo(() => {
    if (value && isSanityDocument(value)) {
      if (!schemaType || !hasSchemaType) {
        return <MissingSchemaType value={value} />
      }

      return (
        <PaneItemPreview
          documentPreviewStore={documentPreviewStore}
          icon={getIconWithFallback(icon, schemaType, DocumentIcon)}
          inventoryChildId={id}
          layout={layout}
          schemaType={schemaType}
          sortOrder={sortOrder}
          value={value}
          presence={documentPresence}
        />
      )
    }

    // Always render non-document values as compact previews
    return (
      <SanityDefaultPreview
        status={
          <HStack align="center" gap={2}>
            {typeof count === 'number' && (
              <Badge data-testid="pane-item-count" label={numberFormat.format(count)} />
            )}
            {singletonDocumentId && <SingletonStatusIndicator documentId={singletonDocumentId} />}
            <div {...stylex.props(styles.chevronWrapper)}>
              <Icon color="secondary" icon={ChevronRightIcon} xstyle={styles.chevron} />
            </div>
          </HStack>
        }
        icon={getIconWithFallback(icon, schemaType, FolderIcon)}
        layout="compact"
        title={title}
      />
    )
  }, [
    count,
    documentPreviewStore,
    hasSchemaType,
    icon,
    id,
    layout,
    numberFormat,
    schemaType,
    singletonDocumentId,
    sortOrder,
    title,
    value,
    documentPresence,
  ])

  const handleClick = useCallback((e: MouseEvent<HTMLElement>) => {
    if (e.metaKey) {
      setClicked(false)
      return
    }

    setClicked(true)
  }, [])

  // Reset `clicked` state when `selected` prop changes
  // oxlint-disable-next-line react/exhaustive-effect-dependencies, react/set-state-in-effect -- pre-existing violation, to be fixed in a follow-up
  useEffect(() => setClicked(false), [selected])

  // Preloads the edit state on hover, using concurrent rendering with `startTransition` so preloads can be interrupted and not block rendering
  const [preloading, setPreload] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const handleMouseEnter = useCallback(() => {
    timeoutRef.current = setTimeout(() => startTransition(() => setPreload(true)), 400)
  }, [])
  const handleMouseLeave = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    startTransition(() => setPreload(false))
  }, [])

  return (
    <PreviewCard
      data-testid={`pane-item-${title}`}
      as={ChildLink as FIXME}
      childId={id}
      childParameters={childParameters}
      data-as="a"
      data-pane-item-row=""
      focusRing
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      pressed={pressed}
      radius={2}
      selected={selected || clicked}
      tabIndex={-1}
      tone="inherit"
      xstyle={[
        margin !== undefined && styles.margin(space(margin)),
        marginTop !== undefined && styles.marginTop(space(marginTop)),
        marginBottom !== undefined && styles.marginBottom(space(marginBottom)),
      ]}
    >
      {preview}
      {preloading &&
        schemaType?.name &&
        (singletonDocumentId || (value && isSanityDocument(value))) && (
          <PreloadDocumentPane documentId={documentId} documentType={schemaType.name} />
        )}
    </PreviewCard>
  )
}

function SingletonStatusIndicator(props: {documentId: string}) {
  const {versions} = useDocumentVersions({documentId: getPublishedId(props.documentId)})

  return <DocumentVersionsStatusIndicator documentVersions={versions} />
}

function PreloadDocumentPane(props: {documentId: string; documentType: string}) {
  const {documentId, documentType} = props
  // Preload the edit state for the document, and keep it alive until mouse leave.
  // No `getTargetScopeId(useTargetDocumentState())` here: this is a best-effort preload of the draft/published
  // pair, so no version scope applies.
  useEditState(getPublishedId(documentId), documentType)

  return null
}
